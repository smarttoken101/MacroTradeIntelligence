import csv
import redis
import time
import logging
from datetime import datetime

from . import config
from .database import Database
from .sentiment import SentimentAnalyzer
from .ner import EntityRecognizer
from .rss_processor import RssProcessor

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

def load_processed_links_to_redis(db, redis_client):
    if redis_client.exists(config.PROCESSED_LINKS_KEY):
        logging.info("Processed links already loaded in Redis.")
        return

    logging.info("Loading existing article links from DB to Redis...")
    links = db.get_all_article_links()
    if links:
        redis_client.sadd(config.PROCESSED_LINKS_KEY, *links)
    logging.info(f"Loaded {len(links)} links into Redis.")

def read_feeds_from_csv(csv_file):
    try:
        with open(csv_file, 'r') as file:
            reader = csv.reader(file)
            for row in reader:
                if row:
                    feed_url = row[0].strip()
                    if feed_url and feed_url.lower().startswith('http'):
                        yield feed_url
                    else:
                        logging.warning(f"Skipping invalid URL: {feed_url}")
    except Exception as e:
        logging.error(f"Error reading CSV file: {e}")

def main():
    db = Database()
    redis_client = redis.Redis(
        host=config.REDIS_HOST,
        port=config.REDIS_PORT,
        db=config.REDIS_DB,
        decode_responses=True
    )

    load_processed_links_to_redis(db, redis_client)

    sentiment_analyzer = SentimentAnalyzer()
    entity_recognizer = EntityRecognizer()
    rss_processor = RssProcessor(sentiment_analyzer, entity_recognizer)

    while True:
        logging.info(f"\n{datetime.now()}: Checking for new articles...")

        feed_urls = read_feeds_from_csv(config.RSS_FEEDS_FILE)

        for feed_url in feed_urls:
            logging.info(f"Processing feed: {feed_url}")
            for article in rss_processor.process_feed(feed_url, redis_client, config.PROCESSED_LINKS_KEY):
                if db.insert_article(article):
                    redis_client.sadd(config.PROCESSED_LINKS_KEY, article['link'])

        logging.info(f"{datetime.now()}: Finished processing feeds. Sleeping for {config.CHECK_INTERVAL / 60:.0f} minutes.")
        time.sleep(config.CHECK_INTERVAL)

if __name__ == "__main__":
    main()
