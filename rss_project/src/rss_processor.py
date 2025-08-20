import feedparser
from datetime import datetime
import logging
from . import scraper

class RssProcessor:
    def __init__(self, sentiment_analyzer, entity_recognizer):
        self.sentiment_analyzer = sentiment_analyzer
        self.entity_recognizer = entity_recognizer

    def process_feed(self, feed_url, redis_client, processed_links_key):
        try:
            feed = feedparser.parse(feed_url)

            for entry in feed.entries:
                try:
                    if not hasattr(entry, 'title') or not hasattr(entry, 'link'):
                        continue

                    if redis_client.sismember(processed_links_key, entry.link):
                        continue

                    content = ""
                    if hasattr(entry, 'content') and entry.content:
                        content = entry.content[0].value
                    elif hasattr(entry, 'description'):
                        content = entry.description

                    if not content or len(content.strip()) < 100:
                        content = scraper.fetch_article_content(entry.link)

                    published = None
                    if hasattr(entry, 'published_parsed') and entry.published_parsed:
                        published = datetime(*entry.published_parsed[:6])
                    elif hasattr(entry, 'updated_parsed') and entry.updated_parsed:
                        published = datetime(*entry.updated_parsed[:6])

                    content_sentiment = self.sentiment_analyzer.analyze(content)
                    headline_sentiment = self.sentiment_analyzer.analyze(entry.title)

                    all_entities = self.entity_recognizer.process_text(entry.title + ' ' + content)

                    tags = []
                    for label in ["ORG", "PRODUCT", "PERSON"]:
                        if label in all_entities:
                            tags.extend(all_entities[label])

                    tags = list(set(tags))

                    article = {
                        'source_url': feed_url,
                        'title': entry.title,
                        'content': content,
                        'link': entry.link,
                        'published': published,
                        'content_sentiment': content_sentiment,
                        'headline_sentiment': headline_sentiment,
                        'tags': tags
                    }

                    yield article

                except Exception as e:
                    logging.error(f"Error processing entry from {feed_url}: {e}")
                    continue

        except Exception as e:
            logging.error(f"Error processing feed {feed_url}: {e}")
