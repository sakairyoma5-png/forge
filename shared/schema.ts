import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, integer, timestamp, boolean, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const stories = pgTable("stories", {
  id: serial("id").primaryKey(),
  tmdbId: integer("tmdb_id").unique(),
  type: text("type").notNull(), // movie, person, book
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
  sessionId: text("session_id").notNull(),
  storyId: integer("story_id").notNull(),
  action: text("action").notNull(), // view, like, bookmark, analyze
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
  sessionId: text("session_id").notNull().unique(),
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
  offeringType: text("offering_type").notNull(), // internship, course, program
  title: text("title").notNull(),
  description: text("description").notNull(),
  location: text("location"),
  isRemote: boolean("is_remote").default(false),
  careerFields: text("career_fields").array(),
  requirements: text("requirements"),
  applicationUrl: text("application_url"),
  subscriptionTier: text("subscription_tier").notNull(), // monthly, annual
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
  sessionId: text("session_id").notNull(),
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

export { conversations, messages } from "./models/chat";
export type { Conversation, Message } from "./models/chat";
