import psycopg2
import os
from dotenv import load_dotenv
from datetime import datetime, timedelta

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

# Test time range filtering
print("Testing time range filtering:")
print("=" * 50)

# Get current time and test dates
now = datetime.now()
yesterday = now - timedelta(days=1)
last_week = now - timedelta(days=7)

print(f"Current time: {now}")
print(f"Yesterday: {yesterday}")
print(f"Last week: {last_week}")

with conn.cursor() as cur:
    # Test articles without time filter
    cur.execute("""
        SELECT title, published_at 
        FROM news_articles 
        WHERE content ILIKE %s 
        ORDER BY published_at DESC
    """, ("%EUR/USD%",))
    
    results = cur.fetchall()
    print(f"\nArticles matching 'EUR/USD' without time filter: {len(results)}")
    for row in results:
        print(f"  - {row[0]} (Published: {row[1]})")
    
    # Test articles with time filter (similar to what the app does)
    cur.execute("""
        SELECT title, published_at 
        FROM news_articles 
        WHERE content ILIKE %s 
        AND published_at > %s
        ORDER BY published_at DESC
    """, ("%EUR/USD%", yesterday))
    
    results = cur.fetchall()
    print(f"\nArticles matching 'EUR/USD' published after {yesterday}: {len(results)}")
    for row in results:
        print(f"  - {row[0]} (Published: {row[1]})")

conn.close()
print("\n" + "=" * 50)
print("Test completed!")
