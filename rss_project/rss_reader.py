import os
import csv
import random
import feedparser
import psycopg2
import redis
import requests
from bs4 import BeautifulSoup
from datetime import datetime
from dotenv import load_dotenv
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from dateutil import parser as date_parser
import time
import spacy
from collections import defaultdict

# Load environment variables
load_dotenv()

class Database:
    def __init__(self):
        self.conn = psycopg2.connect(
            host=os.getenv('DB_HOST'),
            port=os.getenv('DB_PORT'),
            database=os.getenv('DB_NAME'),
            user=os.getenv('DB_USER'),
            password=os.getenv('DB_PASSWORD')
        )
        self.create_tables()
    
    def create_tables(self):
        with self.conn.cursor() as cur:
            # Table structure matches the main application
            cur.execute("""
                CREATE TABLE IF NOT EXISTS news_articles (
                    id SERIAL PRIMARY KEY,
                    analysis_id INTEGER,
                    title TEXT NOT NULL,
                    content TEXT NOT NULL,
                    source TEXT NOT NULL,
                    published_at TIMESTAMP NOT NULL,
                    url TEXT NOT NULL,
                    sentiment TEXT,
                    impact TEXT
                )
            """)
            self.conn.commit()
    
    def insert_article(self, article):
        with self.conn.cursor() as cur:
            try:
                cur.execute("""
                    INSERT INTO news_articles (
                        title, content, source, published_at, url, sentiment, impact
                    )
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                    ON CONFLICT (url) DO NOTHING
                """, (
                    article['title'],
                    article['content'],
                    article['source_url'],
                    article['published'],
                    article['link'],
                    article['content_sentiment']['label'],
                    'medium'  # Default impact level
                ))
                self.conn.commit()
                return True
            except Exception as e:
                print(f"Error inserting article: {e}")
                self.conn.rollback()
                return False

class SentimentAnalyzer:
    def __init__(self):
        self.device = 'cuda' if torch.cuda.is_available() else 'cpu'
        model_name = "ProsusAI/finbert"
        
        # Load model and tokenizer
        self.tokenizer = AutoTokenizer.from_pretrained(model_name)
        self.model = AutoModelForSequenceClassification.from_pretrained(model_name).to(self.device)
        print("Sentiment analyzer initialized.")

    def analyze(self, text):
        if not text or len(text.strip()) == 0:
            return {"label": "neutral", "score": 0.0}
            
        try:
            # Truncate text to a reasonable length
            max_length = 512  # Standard BERT max length
            text = text[:10000]  # Initial truncation to prevent excessive memory usage
            
            # Tokenize with truncation and padding
            inputs = self.tokenizer(
                text, 
                return_tensors="pt", 
                max_length=max_length, 
                truncation=True, 
                padding='max_length'
            ).to(self.device)
            
            # Get model predictions
            with torch.no_grad():
                outputs = self.model(**inputs)
                
            # Process outputs
            scores = torch.nn.functional.softmax(outputs.logits, dim=-1)
            predicted_class = torch.argmax(scores, dim=-1).item()
            confidence = scores[0][predicted_class].item()
            
            # Map class index to label dynamically from model config
            labels = [self.model.config.id2label[i] for i in range(self.model.config.num_labels)]
            label = labels[predicted_class]
            
            return {"label": label.lower(), "score": float(confidence)}
            
        except Exception as e:
            print(f"Error in sentiment analysis: {e}")
            return {"label": "error", "score": 0.0}

class EntityRecognizer:
    def __init__(self):
        # Load the pre-trained spaCy model. This is done only once.
        # 'en_core_web_sm' is the small English model.
        # We disable components we don't need (tagger, parser) for better performance.
        self.nlp = spacy.load("en_core_web_sm", disable=["tagger", "parser", "lemmatizer"])
        print("Entity Recognizer initialized with spaCy.")

    def process_text(self, text):
        """
        Processes text to find and categorize named entities.

        Returns:
            A dictionary of entities, where keys are entity labels (e.g., "ORG")
            and values are lists of the unique entities found for that label.
        """
        if not text:
            return {}

        doc = self.nlp(text)
        entities = defaultdict(list)

        for ent in doc.ents:
            # We are interested in specific entities relevant to finance
            if ent.label_ in ["ORG", "PERSON", "GPE", "PRODUCT", "MONEY"]:
                # Add the entity text to the list for its label, avoiding duplicates
                if ent.text not in entities[ent.label_]:
                    entities[ent.label_].append(ent.text)
        
        return dict(entities)

class RSSReader:
    def __init__(self):
        self.db = Database()
        self.sentiment_analyzer = SentimentAnalyzer()
        self.entity_recognizer = EntityRecognizer()
        self.redis_client = redis.Redis(
            host=os.getenv('REDIS_HOST'),
            port=int(os.getenv('REDIS_PORT')),
            db=0, 
            decode_responses=True
        )
        self.processed_links_key = "processed_article_links"
        self._load_processed_links_to_redis()

        self.user_agents = [
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:89.0) Gecko/20100101 Firefox/89.0',
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.1 Safari/605.1.15',
        ]
    
    def _load_processed_links_to_redis(self):
        # Check if the set already exists to avoid reloading
        if self.redis_client.exists(self.processed_links_key):
            print("Processed links already loaded in Redis.")
            return

        print("Loading existing article links from DB to Redis...")
        with self.db.conn.cursor() as cur:
            cur.execute("SELECT url FROM news_articles")
            links = [row[0] for row in cur.fetchall()]
            if links:
                self.redis_client.sadd(self.processed_links_key, *links)
            print(f"Loaded {len(links)} links into Redis.")

    def fetch_article_content(self, url):
        try:
            headers = {
                'User-Agent': random.choice(self.user_agents),
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
                'Connection': 'keep-alive',
                'Upgrade-Insecure-Requests': '1',
                'DNT': '1'
            }
            
            response = requests.get(url, headers=headers, timeout=15)
            response.raise_for_status()
            
            # Check content type to ensure it's HTML
            content_type = response.headers.get('content-type', '').lower()
            if 'text/html' not in content_type:
                print(f"Skipping non-HTML content from {url}")
                return ""
                
            soup = BeautifulSoup(response.text, 'html.parser')
            
            # Remove unwanted elements
            for element in soup(["script", "style", "nav", "footer", "header", "iframe", "noscript"]):
                element.decompose()
                
            # Try to find main content using common semantic tags
            main_content = soup.find('article') or soup.find('main') or soup.find('div', class_=lambda x: x and ('content' in x or 'article' in x or 'post' in x))
            
            if main_content:
                # If we found a main content area, use that
                text = main_content.get_text(separator=' ', strip=True)
            else:
                # Fall back to body text
                text = soup.get_text(separator=' ', strip=True)
            
            # Clean up whitespace and normalize
            text = ' '.join(text.split())
            
            # Truncate to a reasonable length to avoid memory issues
            max_length = 10000
            if len(text) > max_length:
                text = text[:max_length] + "... [content truncated]"
                
            return text
        except Exception as e:
            print(f"Error fetching article content from {url}: {e}")
            return ""
    
    def process_feed(self, feed_url):
        try:
            feed = feedparser.parse(feed_url)
            
            for entry in feed.entries:
                try:
                    # Skip if no title or link
                    if not hasattr(entry, 'title') or not hasattr(entry, 'link'):
                        continue

                    # Check if the article has already been processed
                    if self.redis_client.sismember(self.processed_links_key, entry.link):
                        continue
                    
                    # Get or fetch content
                    content = ""
                    if hasattr(entry, 'content') and entry.content:
                        content = entry.content[0].value
                    elif hasattr(entry, 'description'):
                        content = entry.description
                    
                    # If still no content, try to fetch from the article URL
                    if not content or len(content.strip()) < 100:
                        content = self.fetch_article_content(entry.link)
                    
                    # Parse publication date
                    published = None
                    if hasattr(entry, 'published_parsed') and entry.published_parsed:
                        published = datetime(*entry.published_parsed[:6])
                    elif hasattr(entry, 'updated_parsed') and entry.updated_parsed:
                        published = datetime(*entry.updated_parsed[:6])
                    
                    # Analyze sentiment and recognize entities
                    content_sentiment = self.sentiment_analyzer.analyze(content)
                    headline_sentiment = self.sentiment_analyzer.analyze(entry.title)

                    # Process text with the NER model
                    all_entities = self.entity_recognizer.process_text(entry.title + ' ' + content)

                    # For now, we will flatten the most relevant entities into a single list for the 'tags' column.
                    # A better long-term solution is to change the database schema (see notes below).
                    tags = []
                    for label in ["ORG", "PRODUCT", "PERSON"]:
                        if label in all_entities:
                            tags.extend(all_entities[label])

                    # Remove duplicates
                    tags = list(set(tags))

                    # Prepare article data
                    article = {
                        'source_url': feed_url,
                        'title': entry.title,
                        'content': content,
                        'link': entry.link,
                        'published': published,
                        'content_sentiment': content_sentiment,
                        'headline_sentiment': headline_sentiment,
                        'tags': tags # Our new, NER-generated tags
                    }
                    
                    # Save to database and add to Redis set
                    if self.db.insert_article(article):
                        self.redis_client.sadd(self.processed_links_key, entry.link)
                    
                except Exception as e:
                    print(f"Error processing entry from {feed_url}: {e}")
                    continue
                    
        except Exception as e:
            print(f"Error processing feed {feed_url}: {e}")
    
    def read_feeds_from_csv(self, csv_file):
        try:
            with open(csv_file, 'r') as file:
                reader = csv.reader(file)
                for row in reader:
                    if row:  # Skip empty lines
                        feed_url = row[0].strip()
                        if feed_url and feed_url.lower().startswith('http'):
                            print(f"Processing feed: {feed_url}")
                            self.process_feed(feed_url)
                        else:
                            print(f"Skipping invalid URL: {feed_url}")
        except Exception as e:
            print(f"Error reading CSV file: {e}")

if __name__ == "__main__":
    # How often to check for new news, in seconds
    CHECK_INTERVAL = 15 * 60  # 15 minutes

    reader = RSSReader()
    
    # Create tables if they don't exist. This is done once at startup.
    reader.db.create_tables()
    
    while True:
        print(f"\n{datetime.now()}: Checking for new articles...")
        reader.read_feeds_from_csv('rss_feeds.csv')
        
        print(f"{datetime.now()}: Finished processing feeds. Sleeping for {CHECK_INTERVAL / 60:.0f} minutes.")
        time.sleep(CHECK_INTERVAL)
