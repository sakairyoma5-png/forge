import {
  type Story, type InsertStory,
  type UserInterest, type InsertUserInterest,
  type InterestScore, type InsertInterestScore,
  type CompanyOffering, type InsertCompanyOffering,
  type StarterGuide, type InsertStarterGuide,
  type UserRole, type InsertUserRole,
  type ViewHistory, type InsertViewHistory,
  stories, userInterests, interestScores, companyOfferings, starterGuides, userRoles, viewHistory,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, ilike, sql } from "drizzle-orm";

export interface IStorage {
  getStory(id: number): Promise<Story | undefined>;
  getStoryByTmdbId(tmdbId: number): Promise<Story | undefined>;
  getStories(limit?: number, offset?: number): Promise<Story[]>;
  searchStories(query: string): Promise<Story[]>;
  createStory(story: InsertStory): Promise<Story>;
  updateStoryAnalysis(id: number, analysis: string, careerTags: string[]): Promise<Story | undefined>;

  trackInterest(interest: InsertUserInterest): Promise<UserInterest>;
  getUserInterests(userId: string): Promise<UserInterest[]>;

  getInterestScores(userId: string): Promise<InterestScore | undefined>;
  upsertInterestScores(scores: InsertInterestScore): Promise<InterestScore>;

  getCompanyOfferings(filters?: { type?: string; field?: string }): Promise<CompanyOffering[]>;
  getCompanyOffering(id: number): Promise<CompanyOffering | undefined>;
  createCompanyOffering(offering: InsertCompanyOffering): Promise<CompanyOffering>;
  getActiveOfferings(): Promise<CompanyOffering[]>;

  getStarterGuide(userId: string): Promise<StarterGuide | undefined>;
  createStarterGuide(guide: InsertStarterGuide): Promise<StarterGuide>;

  getUserRole(userId: string): Promise<UserRole | undefined>;
  setUserRole(role: InsertUserRole): Promise<UserRole>;

  trackView(view: InsertViewHistory): Promise<ViewHistory>;
  getViewHistory(userId: string, limit?: number): Promise<ViewHistory[]>;
}

export class DatabaseStorage implements IStorage {
  async getStory(id: number): Promise<Story | undefined> {
    const [story] = await db.select().from(stories).where(eq(stories.id, id));
    return story;
  }

  async getStoryByTmdbId(tmdbId: number): Promise<Story | undefined> {
    const [story] = await db.select().from(stories).where(eq(stories.tmdbId, tmdbId));
    return story;
  }

  async getStories(limit = 20, offset = 0): Promise<Story[]> {
    return db.select().from(stories).orderBy(desc(stories.popularity)).limit(limit).offset(offset);
  }

  async searchStories(query: string): Promise<Story[]> {
    return db.select().from(stories).where(ilike(stories.title, `%${query}%`)).limit(20);
  }

  async createStory(story: InsertStory): Promise<Story> {
    const [created] = await db.insert(stories).values(story).returning();
    return created;
  }

  async updateStoryAnalysis(id: number, analysis: string, careerTags: string[]): Promise<Story | undefined> {
    const [updated] = await db.update(stories)
      .set({ aiAnalysis: analysis, careerTags })
      .where(eq(stories.id, id))
      .returning();
    return updated;
  }

  async trackInterest(interest: InsertUserInterest): Promise<UserInterest> {
    const [created] = await db.insert(userInterests).values(interest).returning();
    return created;
  }

  async getUserInterests(userId: string): Promise<UserInterest[]> {
    return db.select().from(userInterests)
      .where(eq(userInterests.userId, userId))
      .orderBy(desc(userInterests.createdAt));
  }

  async getInterestScores(userId: string): Promise<InterestScore | undefined> {
    const [scores] = await db.select().from(interestScores)
      .where(eq(interestScores.userId, userId));
    return scores;
  }

  async upsertInterestScores(scores: InsertInterestScore): Promise<InterestScore> {
    const [result] = await db.insert(interestScores)
      .values(scores)
      .onConflictDoUpdate({
        target: interestScores.userId,
        set: {
          tech: scores.tech,
          finance: scores.finance,
          startup: scores.startup,
          creative: scores.creative,
          leadership: scores.leadership,
          social: scores.social,
          updatedAt: sql`CURRENT_TIMESTAMP`,
        },
      })
      .returning();
    return result;
  }

  async getCompanyOfferings(filters?: { type?: string; field?: string }): Promise<CompanyOffering[]> {
    let query = db.select().from(companyOfferings).where(eq(companyOfferings.isActive, true));
    return query.orderBy(desc(companyOfferings.createdAt));
  }

  async getCompanyOffering(id: number): Promise<CompanyOffering | undefined> {
    const [offering] = await db.select().from(companyOfferings).where(eq(companyOfferings.id, id));
    return offering;
  }

  async createCompanyOffering(offering: InsertCompanyOffering): Promise<CompanyOffering> {
    const [created] = await db.insert(companyOfferings).values(offering).returning();
    return created;
  }

  async getActiveOfferings(): Promise<CompanyOffering[]> {
    return db.select().from(companyOfferings)
      .where(eq(companyOfferings.isActive, true))
      .orderBy(desc(companyOfferings.createdAt));
  }

  async getStarterGuide(userId: string): Promise<StarterGuide | undefined> {
    const [guide] = await db.select().from(starterGuides)
      .where(eq(starterGuides.userId, userId))
      .orderBy(desc(starterGuides.createdAt));
    return guide;
  }

  async createStarterGuide(guide: InsertStarterGuide): Promise<StarterGuide> {
    const [created] = await db.insert(starterGuides).values(guide).returning();
    return created;
  }

  async getUserRole(userId: string): Promise<UserRole | undefined> {
    const [role] = await db.select().from(userRoles).where(eq(userRoles.userId, userId));
    return role;
  }

  async setUserRole(role: InsertUserRole): Promise<UserRole> {
    const [result] = await db.insert(userRoles)
      .values(role)
      .onConflictDoUpdate({
        target: userRoles.userId,
        set: {
          role: role.role,
          companyName: role.companyName,
        },
      })
      .returning();
    return result;
  }

  async trackView(view: InsertViewHistory): Promise<ViewHistory> {
    const [created] = await db.insert(viewHistory).values(view).returning();
    return created;
  }

  async getViewHistory(userId: string, limit = 20): Promise<ViewHistory[]> {
    return db.select().from(viewHistory)
      .where(eq(viewHistory.userId, userId))
      .orderBy(desc(viewHistory.viewedAt))
      .limit(limit);
  }
}

export const storage = new DatabaseStorage();
