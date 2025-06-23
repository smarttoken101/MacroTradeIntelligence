interface NewsApiResponse {
  status: string;
  totalResults: number;
  articles: Array<{
    source: { id: string | null; name: string };
    author: string | null;
    title: string;
    description: string;
    url: string;
    urlToImage: string | null;
    publishedAt: string;
    content: string;
  }>;
}

interface NewsSearchParams {
  query: string;
  timeRange: string;
  sources?: string;
  pageSize?: number;
}

export class NewsService {
  private apiKey: string;
  private baseUrl = 'https://newsapi.org/v2';

  constructor() {
    this.apiKey = process.env.NEWS_API_KEY || process.env.NEWSAPI_KEY || '';
    if (!this.apiKey) {
      console.warn('NEWS_API_KEY not found in environment variables');
    }
  }

  async searchForexNews(params: NewsSearchParams): Promise<NewsApiResponse['articles']> {
    if (!this.apiKey) {
      throw new Error('News API key not configured');
    }

    const { query, timeRange, sources, pageSize = 20 } = params;
    
    // Build the search query with forex-specific terms
    const forexQuery = `${query} AND (forex OR currency OR "foreign exchange" OR "central bank" OR "interest rate")`;
    
    // Convert timeRange to from date
    const fromDate = this.getFromDate(timeRange);
    
    const searchParams = new URLSearchParams({
      q: forexQuery,
      from: fromDate,
      sortBy: 'relevancy',
      pageSize: pageSize.toString(),
      apiKey: this.apiKey,
    });

    // Add sources if specified
    if (sources && sources !== 'All Sources') {
      const sourceMap: Record<string, string> = {
        'Reuters': 'reuters',
        'Bloomberg': 'bloomberg',
        'Financial Times': 'financial-times',
        'MarketWatch': 'marketwatch',
      };
      if (sourceMap[sources]) {
        searchParams.append('sources', sourceMap[sources]);
      }
    }

    try {
      const response = await fetch(`${this.baseUrl}/everything?${searchParams}`);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`News API error: ${response.status} - ${errorData.message || response.statusText}`);
      }

      const data: NewsApiResponse = await response.json();
      
      if (data.status !== 'ok') {
        throw new Error(`News API returned error status: ${data.status}`);
      }

      return data.articles.filter(article => 
        article.title && 
        article.content && 
        article.url &&
        !article.title.includes('[Removed]')
      );
    } catch (error) {
      console.error('Error fetching news:', error);
      throw new Error(`Failed to fetch news: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private getFromDate(timeRange: string): string {
    const now = new Date();
    let fromDate: Date;

    switch (timeRange) {
      case 'Last 24 hours':
        fromDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case 'Last 3 days':
        fromDate = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
        break;
      case 'Last week':
        fromDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'Last month':
        fromDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        fromDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    return fromDate.toISOString().split('T')[0];
  }

  async analyzeSentiment(articles: NewsApiResponse['articles']): Promise<Array<{
    title: string;
    content: string;
    source: string;
    publishedAt: Date;
    url: string;
    sentiment: 'bullish' | 'bearish' | 'neutral';
    impact: 'high' | 'medium' | 'low';
  }>> {
    // Simple keyword-based sentiment analysis
    // In production, you'd want to use a more sophisticated NLP service
    return articles.map(article => {
      const text = `${article.title} ${article.description || ''} ${article.content || ''}`.toLowerCase();
      
      const bullishKeywords = [
        'rise', 'gain', 'increase', 'surge', 'rally', 'strengthen', 'boost',
        'positive', 'optimistic', 'bullish', 'growth', 'recovery', 'upward'
      ];
      
      const bearishKeywords = [
        'fall', 'drop', 'decline', 'plunge', 'weaken', 'crash', 'collapse',
        'negative', 'pessimistic', 'bearish', 'recession', 'crisis', 'downward'
      ];

      const bullishCount = bullishKeywords.filter(keyword => text.includes(keyword)).length;
      const bearishCount = bearishKeywords.filter(keyword => text.includes(keyword)).length;

      let sentiment: 'bullish' | 'bearish' | 'neutral' = 'neutral';
      if (bullishCount > bearishCount) {
        sentiment = 'bullish';
      } else if (bearishCount > bullishCount) {
        sentiment = 'bearish';
      }

      // Simple impact assessment based on source and keywords
      const highImpactKeywords = ['central bank', 'interest rate', 'gdp', 'inflation', 'employment'];
      const hasHighImpact = highImpactKeywords.some(keyword => text.includes(keyword));
      const isReliableSource = ['reuters', 'bloomberg', 'financial times'].includes(article.source.name.toLowerCase());
      
      let impact: 'high' | 'medium' | 'low' = 'low';
      if (hasHighImpact && isReliableSource) {
        impact = 'high';
      } else if (hasHighImpact || isReliableSource) {
        impact = 'medium';
      }

      return {
        title: article.title,
        content: article.content || article.description || '',
        source: article.source.name,
        publishedAt: new Date(article.publishedAt),
        url: article.url,
        sentiment,
        impact,
      };
    });
  }
}

export const newsService = new NewsService();
