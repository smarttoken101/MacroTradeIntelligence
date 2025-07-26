import { storage } from '../storage';
import type { NewsArticle } from '@shared/schema';

interface NewsSearchParams {
  query?: string;
  currencyPair?: string;
  timeRange?: string;
  sources?: string;
  pageSize?: number;
}

export class NewsService {
  constructor() {
    // No API key needed as we're reading from the database
  }

  async searchForexNews(params: NewsSearchParams): Promise<NewsArticle[]> {
    console.log('Fetching news articles from the database with criteria...');
    const newsArticles = await storage.getNewsArticlesByCriteria({
      currencyPair: params.currencyPair,
      searchQuery: params.query,
      timeRange: params.timeRange,
      sources: params.sources,
      limit: params.pageSize,
    });
    console.log(`Found ${newsArticles.length} news articles in the database matching criteria.`);
    return newsArticles;
  }
}

export const newsService = new NewsService();

  
