import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, integer, timestamp, boolean, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";

export const stories = pgTable("stories", {
  id: serial("id").primaryKey(),
  tmdbId: integer("tmdb_id").unique(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  overview: text("overview"),
  posterPath: text("poster_path"),
  backdropPath: text("backdrop_path"),
  releaseDate: text("release_date"),
  genres: text("genres").array(),
  voteAverage: real("vote_average"),
  popularity: real("popularity"),
  careerTags: text("career_tags").array(),
  aiAnalysis: text("ai_analysis"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertStorySchema = createInsertSchema(stories).omit({
  id: true,
  createdAt: true,
});
export type InsertStory = z.infer<typeof insertStorySchema>;
export type Story = typeof stories.$inferSelect;

export const userInterests = pgTable("user_interests", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  storyId: integer("story_id").notNull(),
  action: text("action").notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertUserInterestSchema = createInsertSchema(userInterests).omit({
  id: true,
  createdAt: true,
});
export type InsertUserInterest = z.infer<typeof insertUserInterestSchema>;
export type UserInterest = typeof userInterests.$inferSelect;

export const interestScores = pgTable("interest_scores", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  tech: real("tech").default(0).notNull(),
  finance: real("finance").default(0).notNull(),
  startup: real("startup").default(0).notNull(),
  creative: real("creative").default(0).notNull(),
  leadership: real("leadership").default(0).notNull(),
  social: real("social").default(0).notNull(),
  updatedAt: timestamp("updated_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertInterestScoreSchema = createInsertSchema(interestScores).omit({
  id: true,
  updatedAt: true,
});
export type InsertInterestScore = z.infer<typeof insertInterestScoreSchema>;
export type InterestScore = typeof interestScores.$inferSelect;

export const companyOfferings = pgTable("company_offerings", {
  id: serial("id").primaryKey(),
  companyName: text("company_name").notNull(),
  companyEmail: text("company_email").notNull(),
  companyLogo: text("company_logo"),
  companyWebsite: text("company_website"),
  offeringType: text("offering_type").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  location: text("location"),
  isRemote: boolean("is_remote").default(false),
  careerFields: text("career_fields").array(),
  requirements: text("requirements"),
  applicationUrl: text("application_url"),
  subscriptionTier: text("subscription_tier").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
  expiresAt: timestamp("expires_at"),
});

export const insertCompanyOfferingSchema = createInsertSchema(companyOfferings).omit({
  id: true,
  createdAt: true,
  isActive: true,
});
export type InsertCompanyOffering = z.infer<typeof insertCompanyOfferingSchema>;
export type CompanyOffering = typeof companyOfferings.$inferSelect;

export const starterGuides = pgTable("starter_guides", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  books: jsonb("books").notNull(),
  skills: jsonb("skills").notNull(),
  actions: jsonb("actions").notNull(),
  summary: text("summary"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertStarterGuideSchema = createInsertSchema(starterGuides).omit({
  id: true,
  createdAt: true,
});
export type InsertStarterGuide = z.infer<typeof insertStarterGuideSchema>;
export type StarterGuide = typeof starterGuides.$inferSelect;

export const userRoles = pgTable("user_roles", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  role: text("role").notNull().default("user"),
  companyName: text("company_name"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertUserRoleSchema = createInsertSchema(userRoles).omit({
  id: true,
  createdAt: true,
});
export type InsertUserRole = z.infer<typeof insertUserRoleSchema>;
export type UserRole = typeof userRoles.$inferSelect;

export const viewHistory = pgTable("view_history", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  contentType: text("content_type").notNull(),
  contentId: text("content_id").notNull(),
  title: text("title").notNull(),
  thumbnail: text("thumbnail"),
  metadata: jsonb("metadata"),
  viewedAt: timestamp("viewed_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertViewHistorySchema = createInsertSchema(viewHistory).omit({
  id: true,
  viewedAt: true,
});
export type InsertViewHistory = z.infer<typeof insertViewHistorySchema>;
export type ViewHistory = typeof viewHistory.$inferSelect;

export { conversations, messages } from "./models/chat";
export type { Conversation, Message } from "./models/chat";
