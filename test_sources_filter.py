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

def simulate_app_search_with_sources(currency_pair, search_query, time_range, sources):
    """Simulate exactly what the app does when searching for news with sources filter"""
    print(f"Simulating app search:")
    print(f"  Currency pair: {currency_pair}")
    print(f"  Search query: '{search_query}'")
    print(f"  Time range: {time_range}")
    print(f"  Sources: '{sources}'")
    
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
        # Build the query dynamically (same logic as in storage.ts)
        query_parts = []
        params = []
        
        # Currency pair search (always present)
        query_parts.append("content ILIKE %s")
        params.append(f"%{currency_pair}%")
        
        # Search query (might be empty)
        if search_query and search_query.strip():
            query_parts.append("content ILIKE %s")
            params.append(f"%{search_query}%")
        
        # Sources filter (only if not "All Sources")
        if sources and sources != "All Sources":
            query_parts.append("source = %s")
            params.append(sources)
        
        # Time range filter
        query_parts.append("published_at > %s")
        params.append(from_date)
        
        # Build the full query
        where_clause = " AND ".join(query_parts)
        full_query = f"""
            SELECT title, content, source, published_at 
            FROM news_articles 
            WHERE {where_clause}
            ORDER BY published_at DESC
        """
        
        print(f"  SQL Query: {full_query}")
        print(f"  Parameters: {params}")
        
        cur.execute(full_query, params)
        results = cur.fetchall()
        print(f"  Found {len(results)} articles:")
        for row in results:
            print(f"    - {row[0]}")
            print(f"      Published: {row[3]}, Source: {row[2]}")
            print()
        
        return results

print("Testing search with sources filter (matching exact app behavior):")
print("=" * 60)

# Test the exact scenarios from a typical form submission
print("\n1. Testing EUR/USD with empty search query and 'All Sources':")
simulate_app_search_with_sources("EUR/USD", "", "Last week", "All Sources")

print("\n2. Testing EUR/USD with empty search query and specific source:")
simulate_app_search_with_sources("EUR/USD", "", "Last week", "DailyFX")

print("\n3. Testing Gold with empty search query and 'All Sources':")
simulate_app_search_with_sources("Gold", "", "Last week", "All Sources")

print("\n4. Testing Gold with empty search query and specific source:")
simulate_app_search_with_sources("Gold", "", "Last week", "Investing.com")

conn.close()
print("\n" + "=" * 60)
print("Test completed!")
