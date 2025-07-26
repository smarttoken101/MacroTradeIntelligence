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

# Test different search queries that might be used by the application
test_queries = [
    "EUR/USD",
    "Gold",
    "GBP/USD"
]

print("Testing news article search queries:")
print("=" * 50)

with conn.cursor() as cur:
    for query in test_queries:
        print(f"\nSearching for: {query}")
        
        # Test content search (similar to what the app does)
        cur.execute("""
            SELECT title, source, published_at 
            FROM news_articles 
            WHERE content ILIKE %s 
            ORDER BY published_at DESC
        """, (f"%{query}%",))
        
        results = cur.fetchall()
        print(f"  Found {len(results)} articles in content:")
        for row in results:
            print(f"    - {row[0]} ({row[1]})")
        
        # Test title search
        cur.execute("""
            SELECT title, source, published_at 
            FROM news_articles 
            WHERE title ILIKE %s 
            ORDER BY published_at DESC
        """, (f"%{query}%",))
        
        results = cur.fetchall()
        print(f"  Found {len(results)} articles in title:")
        for row in results:
            print(f"    - {row[0]} ({row[1]})")

conn.close()
print("\n" + "=" * 50)
print("Test completed!")
