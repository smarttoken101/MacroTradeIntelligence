import type { 
  Analysis, 
  InsertAnalysis, 
  Report, 
  InsertReport, 
  NewsArticle, 
  InsertNewsArticle, 
  AgentStatus, 
  InsertAgentStatus 
} from '@shared/schema';
import { analyses, reports, newsArticles, agentStatuses } from '@shared/schema';
import { db } from './db';
import { eq, desc, and, sql, gt } from 'drizzle-orm';

export interface IStorage {
  // Analysis methods
  createAnalysis(analysis: InsertAnalysis): Promise<Analysis>;
  getAnalysis(id: number): Promise<Analysis | undefined>;
  getAllAnalyses(): Promise<Analysis[]>;
  getUnsavedAnalyses(userId: string): Promise<Analysis[]>;
  getSavedAnalyses(userId: string): Promise<Analysis[]>;
  getSavedAnalysesCount(userId: string): Promise<number>;
  updateAnalysis(id: number, data: Partial<Analysis>): Promise<void>;
  updateAnalysisStatus(id: number, status: string, completedAt?: Date): Promise<void>;
  
  // Report methods
  createReport(report: InsertReport): Promise<Report>;
  getReportsByAnalysisId(analysisId: number): Promise<Report[]>;
  getReportByAnalysisAndAgent(analysisId: number, agentType: string): Promise<Report | undefined>;
  
  // News article methods
  createNewsArticle(article: InsertNewsArticle): Promise<NewsArticle>;
  updateNewsArticle(id: number, data: Partial<InsertNewsArticle>): Promise<void>;
  getNewsArticlesByAnalysisId(analysisId: number): Promise<NewsArticle[]>;
  getAllNewsArticles(): Promise<NewsArticle[]>;
  getNewsArticlesByCriteria(params: { currencyPair?: string, searchQuery?: string, timeRange?: string, sources?: string, limit?: number }): Promise<NewsArticle[]>;
  
  // Agent status methods
  createAgentStatus(status: InsertAgentStatus): Promise<AgentStatus>;
  updateAgentStatus(analysisId: number, agentType: string, status: string, progress?: number, message?: string): Promise<void>;
  getAgentStatusesByAnalysisId(analysisId: number): Promise<AgentStatus[]>;
}

export class DatabaseStorage implements IStorage {

  async createAnalysis(insertAnalysis: InsertAnalysis): Promise<Analysis> {
    const [analysis] = await db
      .insert(analyses)
      .values({
        ...insertAnalysis,
        status: 'pending',
        createdAt: new Date(),
        completedAt: null,
      })
      .returning();
    return analysis;
  }

  async getAnalysis(id: number): Promise<Analysis | undefined> {
    const [analysis] = await db.select().from(analyses).where(eq(analyses.id, id));
    return analysis || undefined;
  }

  async getAllAnalyses(): Promise<Analysis[]> {
    return await db.select().from(analyses).orderBy(desc(analyses.createdAt));
  }

  async getUnsavedAnalyses(userId: string): Promise<Analysis[]> {
    return await db.select().from(analyses).where(and(eq(analyses.userId, userId), eq(analyses.isSaved, false))).orderBy(desc(analyses.createdAt));
  }

  async getSavedAnalyses(userId: string): Promise<Analysis[]> {
    return await db.select().from(analyses).where(and(eq(analyses.userId, userId), eq(analyses.isSaved, true))).orderBy(desc(analyses.createdAt));
  }

  async getSavedAnalysesCount(userId: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` }).from(analyses).where(and(eq(analyses.userId, userId), eq(analyses.isSaved, true)));
    return result[0].count;
  }

  async updateAnalysis(id: number, data: Partial<Analysis>): Promise<void> {
    await db.update(analyses).set(data).where(eq(analyses.id, id));
  }

  async updateAnalysisStatus(id: number, status: string, completedAt?: Date): Promise<void> {
    await db
      .update(analyses)
      .set({ 
        status, 
        completedAt: completedAt || null 
      })
      .where(eq(analyses.id, id));
  }

  async createReport(insertReport: InsertReport): Promise<Report> {
    const [report] = await db
      .insert(reports)
      .values({
        ...insertReport,
        createdAt: new Date(),
      })
      .returning();
    return report;
  }

  async getReportsByAnalysisId(analysisId: number): Promise<Report[]> {
    return await db.select().from(reports).where(eq(reports.analysisId, analysisId));
  }

  async getReportByAnalysisAndAgent(analysisId: number, agentType: string): Promise<Report | undefined> {
    const [report] = await db
      .select()
      .from(reports)
      .where(and(
        eq(reports.analysisId, analysisId),
        eq(reports.agentType, agentType)
      ));
    return report || undefined;
  }

  async createNewsArticle(insertArticle: InsertNewsArticle): Promise<NewsArticle> {
    const [article] = await db
      .insert(newsArticles)
      .values({
        ...insertArticle,
        publishedAt: insertArticle.publishedAt || new Date(),
        analysisId: insertArticle.analysisId || null, // Handle nullable analysisId
      })
      .returning();
    return article;
  }

  async getNewsArticlesByAnalysisId(analysisId: number): Promise<NewsArticle[]> {
    return await db.select().from(newsArticles).where(eq(newsArticles.analysisId, analysisId));
  }

  async updateNewsArticle(id: number, data: Partial<InsertNewsArticle>): Promise<void> {
    await db.update(newsArticles).set(data).where(eq(newsArticles.id, id));
  }

  async getAllNewsArticles(): Promise<NewsArticle[]> {
    return await db.select().from(newsArticles).orderBy(desc(newsArticles.publishedAt));
  }

  async getNewsArticlesByCriteria(params: { currencyPair?: string, searchQuery?: string, timeRange?: string, sources?: string, limit?: number }): Promise<NewsArticle[]> {
    let query = db.select().from(newsArticles).$dynamic();

    if (params.currencyPair) {
      query = query.where(sql`${newsArticles.content} ILIKE ${'%' + params.currencyPair + '%'}`);
    }

    if (params.searchQuery) {
      query = query.where(sql`${newsArticles.content} ILIKE ${'%' + params.searchQuery + '%'}`);
    }

    if (params.sources) {
      query = query.where(eq(newsArticles.source, params.sources));
    }

    // Basic timeRange filtering (can be expanded)
    if (params.timeRange) {
      const now = new Date();
      let fromDate: Date;

      switch (params.timeRange) {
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
          fromDate = new Date(0); // All time if no specific range
      }
      query = query.where(gt(newsArticles.publishedAt, fromDate));
    }

    if (params.limit) {
      query = query.limit(params.limit);
    }

    return await query.orderBy(desc(newsArticles.publishedAt));
  }

  async createAgentStatus(insertStatus: InsertAgentStatus): Promise<AgentStatus> {
    const [status] = await db
      .insert(agentStatuses)
      .values({
        ...insertStatus,
        updatedAt: new Date(),
      })
      .returning();
    return status;
  }

  async updateAgentStatus(analysisId: number, agentType: string, status: string, progress?: number, message?: string): Promise<void> {
    await db
      .update(agentStatuses)
      .set({
        status,
        progress: progress || null,
        message: message || null,
        updatedAt: new Date(),
      })
      .where(and(
        eq(agentStatuses.analysisId, analysisId),
        eq(agentStatuses.agentType, agentType)
      ));
  }

  async getAgentStatusesByAnalysisId(analysisId: number): Promise<AgentStatus[]> {
    return await db.select().from(agentStatuses).where(eq(agentStatuses.analysisId, analysisId));
  }
}

export const storage = new DatabaseStorage();
