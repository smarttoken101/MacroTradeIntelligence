import neo4j, { Driver } from 'neo4j-driver';

let driver: Driver;

export async function connectToNeo4j() {
  try {
    driver = neo4j.driver(
      process.env.NEO4J_URI || 'bolt://localhost:7687',
      neo4j.auth.basic(process.env.NEO4J_USER || '', process.env.NEO4J_PASSWORD || '')
    );
    await driver.verifyConnectivity();
    console.log('Neo4j connected successfully');
  } catch (error) {
    console.error('Neo4j connection failed:', error);
    process.exit(1);
  }
}

export function getNeo4jDriver() {
  if (!driver) {
    throw new Error('Neo4j driver not initialized. Call connectToNeo4j first.');
  }
  return driver;
}

export async function closeNeo4jConnection() {
  if (driver) {
    await driver.close();
    console.log('Neo4j connection closed.');
  }
}

// Example function to run a simple query
export async function runQuery(query: string, params: Record<string, any> = {}) {
  const session = driver.session();
  try {
    const result = await session.run(query, params);
    return result.records;
  } finally {
    await session.close();
  }
}

export async function getHistoricalAnalysisData(currencyPair: string, timeRange: string) {
  const session = driver.session();
  try {
    let startDate: Date;
    switch (timeRange) {
      case "Last 24 hours":
        startDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
        break;
      case "3 days":
        startDate = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
        break;
      case "1 week":
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        break;
      default:
        // Default to a reasonable period if timeRange is not recognized
        startDate = new Date(0); // Epoch, effectively all time
        break;
    }

    const query = `
      MATCH (a:Analysis)-[:HAS_NEWS_ARTICLE]->(n:NewsArticle)
      WHERE a.currencyPair = $currencyPair AND a.createdAt >= $startDate
      RETURN a, COLLECT(n) AS newsArticles
      ORDER BY a.createdAt DESC
    `;

    const result = await session.run(query, {
      currencyPair,
      startDate: startDate.toISOString(),
    });

    const historicalData: any[] = [];
    result.records.forEach(record => {
      const analysis = record.get('a').properties;
      const newsArticles = record.get('newsArticles').map((node: any) => node.properties);
      historicalData.push({ analysis, newsArticles });
    });

    return historicalData;
  } finally {
    await session.close();
  }
}
