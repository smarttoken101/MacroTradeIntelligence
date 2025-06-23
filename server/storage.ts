import { 
  users, analyses, reports, newsArticles, agentStatuses,
  type User, type InsertUser,
  type Analysis, type InsertAnalysis,
  type Report, type InsertReport,
  type NewsArticle, type InsertNewsArticle,
  type AgentStatus, type InsertAgentStatus
} from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Analysis methods
  createAnalysis(analysis: InsertAnalysis): Promise<Analysis>;
  getAnalysis(id: number): Promise<Analysis | undefined>;
  getAllAnalyses(): Promise<Analysis[]>;
  updateAnalysisStatus(id: number, status: string, completedAt?: Date): Promise<void>;
  
  // Report methods
  createReport(report: InsertReport): Promise<Report>;
  getReportsByAnalysisId(analysisId: number): Promise<Report[]>;
  getReportByAnalysisAndAgent(analysisId: number, agentType: string): Promise<Report | undefined>;
  
  // News article methods
  createNewsArticle(article: InsertNewsArticle): Promise<NewsArticle>;
  getNewsArticlesByAnalysisId(analysisId: number): Promise<NewsArticle[]>;
  
  // Agent status methods
  createAgentStatus(status: InsertAgentStatus): Promise<AgentStatus>;
  updateAgentStatus(analysisId: number, agentType: string, status: string, progress?: number, message?: string): Promise<void>;
  getAgentStatusesByAnalysisId(analysisId: number): Promise<AgentStatus[]>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private analyses: Map<number, Analysis>;
  private reports: Map<number, Report>;
  private newsArticles: Map<number, NewsArticle>;
  private agentStatuses: Map<number, AgentStatus>;
  private currentUserId: number;
  private currentAnalysisId: number;
  private currentReportId: number;
  private currentNewsArticleId: number;
  private currentAgentStatusId: number;

  constructor() {
    this.users = new Map();
    this.analyses = new Map();
    this.reports = new Map();
    this.newsArticles = new Map();
    this.agentStatuses = new Map();
    this.currentUserId = 1;
    this.currentAnalysisId = 1;
    this.currentReportId = 1;
    this.currentNewsArticleId = 1;
    this.currentAgentStatusId = 1;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createAnalysis(insertAnalysis: InsertAnalysis): Promise<Analysis> {
    const id = this.currentAnalysisId++;
    const analysis: Analysis = {
      ...insertAnalysis,
      id,
      status: "pending",
      createdAt: new Date(),
      completedAt: null,
    };
    this.analyses.set(id, analysis);
    return analysis;
  }

  async getAnalysis(id: number): Promise<Analysis | undefined> {
    return this.analyses.get(id);
  }

  async getAllAnalyses(): Promise<Analysis[]> {
    return Array.from(this.analyses.values()).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async updateAnalysisStatus(id: number, status: string, completedAt?: Date): Promise<void> {
    const analysis = this.analyses.get(id);
    if (analysis) {
      analysis.status = status;
      if (completedAt) {
        analysis.completedAt = completedAt;
      }
      this.analyses.set(id, analysis);
    }
  }

  async createReport(insertReport: InsertReport): Promise<Report> {
    const id = this.currentReportId++;
    const report: Report = {
      ...insertReport,
      id,
      metadata: insertReport.metadata || null,
      createdAt: new Date(),
    };
    this.reports.set(id, report);
    return report;
  }

  async getReportsByAnalysisId(analysisId: number): Promise<Report[]> {
    return Array.from(this.reports.values()).filter(report => report.analysisId === analysisId);
  }

  async getReportByAnalysisAndAgent(analysisId: number, agentType: string): Promise<Report | undefined> {
    return Array.from(this.reports.values()).find(
      report => report.analysisId === analysisId && report.agentType === agentType
    );
  }

  async createNewsArticle(insertArticle: InsertNewsArticle): Promise<NewsArticle> {
    const id = this.currentNewsArticleId++;
    const article: NewsArticle = {
      ...insertArticle,
      id,
      sentiment: insertArticle.sentiment || null,
      impact: insertArticle.impact || null,
    };
    this.newsArticles.set(id, article);
    return article;
  }

  async getNewsArticlesByAnalysisId(analysisId: number): Promise<NewsArticle[]> {
    return Array.from(this.newsArticles.values()).filter(article => article.analysisId === analysisId);
  }

  async createAgentStatus(insertStatus: InsertAgentStatus): Promise<AgentStatus> {
    const id = this.currentAgentStatusId++;
    const status: AgentStatus = {
      ...insertStatus,
      id,
      progress: insertStatus.progress || null,
      message: insertStatus.message || null,
      updatedAt: new Date(),
    };
    this.agentStatuses.set(id, status);
    return status;
  }

  async updateAgentStatus(analysisId: number, agentType: string, status: string, progress?: number, message?: string): Promise<void> {
    const existingStatus = Array.from(this.agentStatuses.values()).find(
      s => s.analysisId === analysisId && s.agentType === agentType
    );

    if (existingStatus) {
      existingStatus.status = status;
      if (progress !== undefined) existingStatus.progress = progress;
      if (message !== undefined) existingStatus.message = message;
      existingStatus.updatedAt = new Date();
      this.agentStatuses.set(existingStatus.id, existingStatus);
    } else {
      await this.createAgentStatus({
        analysisId,
        agentType,
        status,
        progress: progress || 0,
        message: message || null,
      });
    }
  }

  async getAgentStatusesByAnalysisId(analysisId: number): Promise<AgentStatus[]> {
    return Array.from(this.agentStatuses.values()).filter(status => status.analysisId === analysisId);
  }
}

export const storage = new MemStorage();
