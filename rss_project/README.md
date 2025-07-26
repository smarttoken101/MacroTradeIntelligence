# Financial News RSS Reader with Sentiment Analysis and Asset Tagging

## Overview

This project is a sophisticated RSS feed reader designed to gather financial news, analyze it, and store it for further use. It continuously monitors a list of RSS feeds, fetches new articles, performs sentiment analysis on both the headline and the content, tags articles with relevant financial assets, and stores the enriched data in a PostgreSQL database.

To ensure efficiency and prevent duplicate processing, it uses a Redis cache to keep track of all processed articles. The entire environment is containerized with Docker for easy setup and deployment.

## Key Features

- **Continuous RSS Monitoring**: The script runs in a loop, checking for new articles from the feeds listed in `rss_feeds.csv` every 15 minutes.
- **Dual Sentiment Analysis**: Utilizes the FinBERT model to perform sentiment analysis on both the article **headline** and its full **content**, providing nuanced insights.
- **Financial Asset Tagging**: Automatically tags articles with relevant financial assets (e.g., `EUR/USD`, `Gold`, `AAPL`, `S&P 500`) based on keywords.
- **Robust Data Storage**: Stores all processed data, including sentiment scores and tags, in a PostgreSQL database.
- **Efficient Duplicate Checking**: Leverages a Redis cache to keep track of processed article links, ensuring each article is processed only once and preventing database strain.
- **Web Scraping**: If an RSS feed provides only a summary, the application attempts to scrape the full article content from the source URL.
- **Dockerized Environment**: The entire stack (PostgreSQL, Redis) is managed by Docker Compose, making setup and execution straightforward.
- **Resilient & Extensible**: Designed to handle web scraping errors and can be easily extended with new feeds, tags, or analysis modules.

## System Architecture

The system consists of three main components running together:
1.  **Python Scraper (`rss_reader.py`)**: The core application that fetches, processes, and analyzes the news.
2.  **PostgreSQL Database**: The primary data store for all news articles and their associated metadata.
3.  **Redis Cache**: A high-speed cache used to store the links of processed articles to avoid redundant work.

These services are orchestrated using `docker-compose.yml`.

## Setup and Installation

### Prerequisites
- [Docker](https://www.docker.com/get-started) and [Docker Compose](https://docs.docker.com/compose/install/)
- [Python 3.8+](https://www.python.org/downloads/) and `pip`

### 1. Configure Environment Variables

The application uses a `.env` file for configuration. A sample is provided below. Create a file named `.env` in the project root:

```env
# PostgreSQL Configuration
DB_HOST=localhost
DB_PORT=5433
DB_NAME=news_db
DB_USER=user
DB_PASSWORD=password

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
```

### 2. Add RSS Feeds

Edit the `rss_feeds.csv` file and add the RSS feed URLs you want to monitor, one per line.

```csv
http://feeds.marketwatch.com/marketwatch/realtimeheadlines/
https://www.investing.com/rss/news.rss
```

### 3. Build and Start Services

Launch the PostgreSQL and Redis containers using Docker Compose:

```bash
docker-compose up -d --build
```

### 4. Install Python Dependencies

Install the required Python libraries using `pip`:

```bash
pip install -r requirements.txt
```
*(Note: Using a virtual environment is highly recommended.)*

## Usage

To start the continuous feed monitoring process, run the main script:

```bash
python rss_reader.py
```

The script will start, initialize the database schema, load existing article links into Redis, and begin its first cycle of fetching and processing news. It will then repeat the cycle every 15 minutes.

## Database Schema

The data is stored in the `news_articles` table with the following structure:

| Column                     | Type          | Description                                           |
| -------------------------- | ------------- | ----------------------------------------------------- |
| `id`                       | `SERIAL`      | Primary key.                                          |
| `source_url`               | `VARCHAR`     | The source RSS feed URL.                              |
| `title`                    | `TEXT`        | The article title.                                    |
| `content`                  | `TEXT`        | The full article content.                             |
| `link`                     | `VARCHAR`     | The unique URL to the original article.               |
| `published`                | `TIMESTAMP`   | The publication date of the article.                  |
| `content_sentiment_label`  | `VARCHAR`     | Sentiment of the content (e.g., `positive`, `neutral`). |
| `content_sentiment_score`  | `FLOAT`       | Confidence score of the content sentiment.            |
| `headline_sentiment_label` | `VARCHAR`     | Sentiment of the headline.                            |
| `headline_sentiment_score` | `FLOAT`       | Confidence score of the headline sentiment.           |
| `tags`                     | `TEXT[]`      | Array of financial asset tags.                        |
| `created_at`               | `TIMESTAMP`   | Timestamp of when the record was created.             |

   ```

   This will:
   - Read RSS feed URLs from `rss_feeds.csv`
   - Fetch and parse each feed
   - Extract article content
   - Perform sentiment analysis using FinBERT
   - Store results in the PostgreSQL database

## Database Schema

The application uses a PostgreSQL database with the following table:

```sql
CREATE TABLE news_articles (
    id SERIAL PRIMARY KEY,
    source_url VARCHAR(1000) NOT NULL,
    title TEXT NOT NULL,
    content TEXT,
    link VARCHAR(1000) NOT NULL,
    published TIMESTAMP,
    sentiment_label VARCHAR(50),
    sentiment_score FLOAT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(link)
);
```

## Configuration

Database connection settings can be configured in the `.env` file:

```
DB_HOST=localhost
DB_PORT=5433
DB_NAME=news_db
DB_USER=user
DB_PASSWORD=password
```

## Adding More RSS Feeds

Edit the `rss_feeds.csv` file to add or remove RSS feed URLs, with one URL per line.

## Notes

- The application skips duplicate articles based on the article link.
- Sentiment analysis is performed using the FinBERT model from Hugging Face.
- The first run may take some time as it downloads the FinBERT model.
