import logging
import redis
from datetime import datetime

from .src import config
from .src.database import Database
from .src.sentiment import SentimentAnalyzer
from .src.ner import EntityRecognizer
from .src.rss_processor import RssProcessor
from .src.main import load_processed_links_to_redis, read_feeds_from_csv

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

def run_test():
    # Override the RSS feeds file for the test
    config.RSS_FEEDS_FILE = 'rss_project/test_rss_feeds.csv'

    db = Database()
    redis_client = redis.Redis(
        host=config.REDIS_HOST,
        port=config.REDIS_PORT,
        db=config.REDIS_DB,
        decode_responses=True
    )

    # Clear redis for a clean test run
    redis_client.delete(config.PROCESSED_LINKS_KEY)

    load_processed_links_to_redis(db, redis_client)

    sentiment_analyzer = SentimentAnalyzer()
    entity_recognizer = EntityRecognizer()
    rss_processor = RssProcessor(sentiment_analyzer, entity_recognizer)

    logging.info(f"\n{datetime.now()}: Checking for new articles...")

    feed_urls = read_feeds_from_csv(config.RSS_FEEDS_FILE)

    for feed_url in feed_urls:
        logging.info(f"Processing feed: {feed_url}")
        for article in rss_processor.process_feed(feed_url, redis_client, config.PROCESSED_LINKS_KEY):
            if db.insert_article(article):
                redis_client.sadd(config.PROCESSED_LINKS_KEY, article['link'])

    logging.info(f"{datetime.now()}: Finished processing feeds for test run.")

if __name__ == "__main__":
    run_test()
