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

def simulate_app_search(currency_pair, time_range):
    """Simulate exactly what the app does when searching for news"""
    print(f"Simulating app search for currency pair: {currency_pair}, time range: {time_range}")
    
    # Calculate the date range (same logic as in storage.ts)
    now = datetime.now()
    if time_range == 'Last 24 hours':
        from_date = now - timedelta(hours=24)
    elif time_range == 'Last 3 days':
        from_date = now - timedelta(days=3)
    elif time_range == 'Last week':
        from_date = now - timedelta(days=7)
    elif time_range == 'Last month':
        from_date = now - timedelta(days=30)
    else:
        from_date = datetime(1970, 1, 1)  # Default to beginning of time
    
    print(f"  Searching for articles published after: {from_date}")
    
    with conn.cursor() as cur:
        # This is exactly what the app does in getNewsArticlesByCriteria
        cur.execute("""
            SELECT title, content, source, published_at 
            FROM news_articles 
            WHERE content ILIKE %s 
            AND published_at > %s
            ORDER BY published_at DESC
        """, (f"%{currency_pair}%", from_date))
        
        results = cur.fetchall()
        print(f"  Found {len(results)} articles:")
        for row in results:
            print(f"    - {row[0]}")
            print(f"      Published: {row[3]}, Source: {row[2]}")
            print(f"      Content preview: {row[1][:100]}...")
            print()
        
        return results

print("Testing full search simulation (matching app behavior):")
print("=" * 60)

# Test cases that match what users would enter
test_cases = [
    ("EUR/USD", "Last week"),
    ("Gold", "Last week"),
    ("GBP/USD", "Last week"),
    ("EUR/USD", "Last 24 hours"),
    ("EUR/USD", "Last 3 days"),
]

for currency_pair, time_range in test_cases:
    print()
    simulate_app_search(currency_pair, time_range)
    print("-" * 40)

conn.close()
print("\n" + "=" * 60)
print("Test completed!")
