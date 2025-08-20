import psycopg2
import logging
from . import config

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

class Database:
    def __init__(self):
        self.conn = psycopg2.connect(
            host=config.DB_HOST,
            port=config.DB_PORT,
            database=config.DB_NAME,
            user=config.DB_USER,
            password=config.DB_PASSWORD
        )
        self.create_table()

    def create_table(self):
        with self.conn.cursor() as cur:
            cur.execute("""
                CREATE TABLE IF NOT EXISTS news_articles (
                    id SERIAL PRIMARY KEY,
                    source_url VARCHAR(1000) NOT NULL,
                    title TEXT NOT NULL,
                    content TEXT,
                    link VARCHAR(1000) NOT NULL,
                    published TIMESTAMP,
                    content_sentiment_label VARCHAR(50),
                    content_sentiment_score FLOAT,
                    headline_sentiment_label VARCHAR(50),
                    headline_sentiment_score FLOAT,
                    tags TEXT[],
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE(link)
                );
            """)
            self.conn.commit()
            logging.info("Database table 'news_articles' is ready.")

    def insert_article(self, article):
        with self.conn.cursor() as cur:
            try:
                cur.execute("""
                    INSERT INTO news_articles (
                        source_url, title, content, link, published,
                        content_sentiment_label, content_sentiment_score,
                        headline_sentiment_label, headline_sentiment_score,
                        tags
                    )
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                    ON CONFLICT (link) DO NOTHING;
                """, (
                    article['source_url'],
                    article['title'],
                    article['content'],
                    article['link'],
                    article['published'],
                    article['content_sentiment']['label'],
                    article['content_sentiment']['score'],
                    article['headline_sentiment']['label'],
                    article['headline_sentiment']['score'],
                    article['tags']
                ))
                self.conn.commit()
                return True
            except Exception as e:
                logging.error(f"Error inserting article: {e}")
                self.conn.rollback()
                return False

    def get_all_article_links(self):
        with self.conn.cursor() as cur:
            cur.execute("SELECT link FROM news_articles")
            return [row[0] for row in cur.fetchall()]
