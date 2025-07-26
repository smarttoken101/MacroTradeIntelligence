import psycopg2
import os
from dotenv import load_dotenv
from datetime import datetime, timedelta
import bcrypt

# Load environment variables
load_dotenv()

# Database connection
conn = psycopg2.connect(
    host=os.getenv('DB_HOST', 'localhost'),
    port=os.getenv('DB_PORT', '5433'),
    database=os.getenv('DB_NAME', 'macrotrade_intelligence'),
    user=os.getenv('DB_USER', 'macrotrade_user'),
    password=os.getenv('DB_PASSWORD', 'macrotrade_password')
)

# Sample news articles
sample_articles = [
    {
        'title': 'EUR/USD Analysis: Euro Strengthens Against Dollar',
        'content': 'The Euro has shown strength against the US Dollar in recent trading sessions. Economic indicators from the Eurozone suggest continued growth momentum. The European Central Bank\'s recent policy decisions have bolstered confidence in the currency.',
        'source': 'ForexLive',
        'published_at': datetime.now() - timedelta(hours=2),
        'url': 'https://example.com/eur-usd-analysis-1',
        'sentiment': 'bullish',
        'impact': 'high'
    },
    {
        'title': 'GBP/USD Forecast: Pound Faces Headwinds',
        'content': 'The British Pound is facing pressure against the US Dollar due to concerns over Brexit implications and economic uncertainty. Market analysts are closely watching the Bank of England\'s next moves.',
        'source': 'MarketWatch',
        'published_at': datetime.now() - timedelta(hours=5),
        'url': 'https://example.com/gbp-usd-forecast-1',
        'sentiment': 'bearish',
        'impact': 'medium'
    },
    {
        'title': 'Gold Prices Surge Amid Market Uncertainty',
        'content': 'Gold prices have surged as investors seek safe-haven assets amid global market uncertainty. The precious metal is benefiting from geopolitical tensions and concerns over inflation.',
        'source': 'Investing.com',
        'published_at': datetime.now() - timedelta(hours=1),
        'url': 'https://example.com/gold-prices-surge-1',
        'sentiment': 'bullish',
        'impact': 'high'
    },
    {
        'title': 'Oil Market Update: Brent Crude Volatility',
        'content': 'Brent crude oil prices are experiencing significant volatility due to supply concerns and geopolitical tensions in key producing regions. Analysts are divided on the short-term outlook.',
        'source': 'OilPrice.com',
        'published_at': datetime.now() - timedelta(hours=3),
        'url': 'https://example.com/oil-market-update-1',
        'sentiment': 'neutral',
        'impact': 'high'
    },
    {
        'title': 'USD/JPY Technical Analysis: Yen Weakness Continues',
        'content': 'The Japanese Yen continues to weaken against the US Dollar as the Bank of Japan maintains its ultra-loose monetary policy. Technical indicators suggest further downside potential.',
        'source': 'FXStreet',
        'published_at': datetime.now() - timedelta(hours=4),
        'url': 'https://example.com/usd-jpy-analysis-1',
        'sentiment': 'bearish',
        'impact': 'medium'
    },
    {
        'title': 'EUR/USD Weekly Outlook: Technical Resistance Levels',
        'content': 'The EUR/USD pair is approaching key technical resistance levels. Traders are watching closely for breakout signals that could indicate the next major move in this currency pair.',
        'source': 'DailyFX',
        'published_at': datetime.now() - timedelta(hours=6),
        'url': 'https://example.com/eur-usd-outlook-1',
        'sentiment': 'neutral',
        'impact': 'medium'
    },
    {
        'title': 'Cryptocurrency Market: Bitcoin Shows Resilience',
        'content': 'Bitcoin has shown resilience against broader market downturns, with institutional adoption continuing to drive interest. The cryptocurrency remains a key focus for both retail and institutional investors.',
        'source': 'CoinDesk',
        'published_at': datetime.now() - timedelta(hours=1),
        'url': 'https://example.com/bitcoin-resilience-1',
        'sentiment': 'bullish',
        'impact': 'high'
    }
]

# Insert sample articles
with conn.cursor() as cur:
    for article in sample_articles:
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
                article['source'],
                article['published_at'],
                article['url'],
                article['sentiment'],
                article['impact']
            ))
            print(f"Inserted: {article['title']}")
        except Exception as e:
            print(f"Error inserting article: {e}")

# Create a test user
try:
    with conn.cursor() as cur:
        password = "password"
        hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt(10))
        cur.execute("""
            INSERT INTO users (username, password, email, is_verified)
            VALUES (%s, %s, %s, %s)
            ON CONFLICT (username) DO NOTHING
        """, ("testuser", hashed_password.decode('utf-8'), "testuser@example.com", True))
        print("Test user created successfully!")
except Exception as e:
    print(f"Error creating test user: {e}")

conn.commit()
conn.close()
print("News articles populated successfully!")
