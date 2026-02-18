import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const TMDB_BASE = "https://api.themoviedb.org/3";

async function tmdbFetch(path: string, params: Record<string, string> = {}) {
  const token = (process.env.TMDB_API_TOKEN || "").trim();
  const url = new URL(`${TMDB_BASE}${path}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
      accept: "application/json",
    },
  });
  if (!res.ok) throw new Error(`TMDb error: ${res.status}`);
  return res.json();
}

function getUserId(req: any): string {
  return req.user?.claims?.sub;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  await setupAuth(app);
  registerAuthRoutes(app);

  // ─── TMDb Proxy (public) ───
  app.get("/api/tmdb/trending", async (_req, res) => {
    try {
      const data = await tmdbFetch("/trending/movie/week");
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/tmdb/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) return res.status(400).json({ error: "Query required" });
      const data = await tmdbFetch("/search/movie", { query });
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/tmdb/movie/:id", async (req, res) => {
    try {
      const data = await tmdbFetch(`/movie/${req.params.id}`, { append_to_response: "credits" });
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/tmdb/genres", async (_req, res) => {
    try {
      const data = await tmdbFetch("/genre/movie/list");
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // ─── Stories (public) ───
  app.get("/api/stories", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      const stories = await storage.getStories(limit, offset);
      res.json(stories);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/stories/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) return res.status(400).json({ error: "Query required" });
      const stories = await storage.searchStories(query);
      res.json(stories);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/stories/:id", async (req, res) => {
    try {
      const story = await storage.getStory(parseInt(req.params.id));
      if (!story) return res.status(404).json({ error: "Story not found" });
      res.json(story);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/stories/import-tmdb", async (req, res) => {
    try {
      const { tmdbId } = req.body;
      const existing = await storage.getStoryByTmdbId(tmdbId);
      if (existing) return res.json(existing);

      const movie = await tmdbFetch(`/movie/${tmdbId}`);
      const story = await storage.createStory({
        tmdbId: movie.id,
        type: "movie",
        title: movie.title,
        overview: movie.overview,
        posterPath: movie.poster_path,
        backdropPath: movie.backdrop_path,
        releaseDate: movie.release_date,
        genres: movie.genres?.map((g: any) => g.name) || [],
        voteAverage: movie.vote_average,
        popularity: movie.popularity,
        careerTags: null,
        aiAnalysis: null,
      });
      res.json(story);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // ─── AI Career Analysis (requires login) ───
  app.post("/api/analyze-story", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      const { storyId } = req.body;
      const story = await storage.getStory(storyId);
      if (!story) return res.status(404).json({ error: "Story not found" });

      if (story.aiAnalysis) {
        if (userId) {
          await storage.trackInterest({ userId, storyId, action: "analyze" });
        }
        return res.json({ analysis: story.aiAnalysis, careerTags: story.careerTags });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are a career discovery assistant for "Forge" - a platform that connects stories (movies, books, real people) to real career opportunities. Analyze the given story and identify career paths, industries, and skills that someone drawn to this story might be interested in. Be specific and actionable. Format your response as JSON with these fields:
            - analysis: A compelling 2-3 paragraph narrative connecting the story themes to career opportunities
            - careerTags: Array of career fields (from: tech, finance, startup, creative, leadership, social, engineering, healthcare, law, education, media, consulting)
            - interestScores: Object with scores 0-1 for: tech, finance, startup, creative, leadership, social`
          },
          {
            role: "user",
            content: `Movie: "${story.title}"\nGenres: ${story.genres?.join(", ")}\nOverview: ${story.overview}`
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 1000,
      });

      const result = JSON.parse(response.choices[0]?.message?.content || "{}");

      await storage.updateStoryAnalysis(storyId, result.analysis, result.careerTags || []);

      if (userId && result.interestScores) {
        const currentScores = await storage.getInterestScores(userId);
        const scores = result.interestScores;
        if (currentScores) {
          await storage.upsertInterestScores({
            userId,
            tech: Math.min(1, (currentScores.tech + (scores.tech || 0)) / 2),
            finance: Math.min(1, (currentScores.finance + (scores.finance || 0)) / 2),
            startup: Math.min(1, (currentScores.startup + (scores.startup || 0)) / 2),
            creative: Math.min(1, (currentScores.creative + (scores.creative || 0)) / 2),
            leadership: Math.min(1, (currentScores.leadership + (scores.leadership || 0)) / 2),
            social: Math.min(1, (currentScores.social + (scores.social || 0)) / 2),
          });
        } else {
          await storage.upsertInterestScores({
            userId,
            tech: scores.tech || 0,
            finance: scores.finance || 0,
            startup: scores.startup || 0,
            creative: scores.creative || 0,
            leadership: scores.leadership || 0,
            social: scores.social || 0,
          });
        }
      }

      if (userId) {
        await storage.trackInterest({ userId, storyId, action: "analyze" });
      }

      res.json({ analysis: result.analysis, careerTags: result.careerTags });
    } catch (e: any) {
      console.error("AI analysis error:", e);
      res.status(500).json({ error: e.message });
    }
  });

  // ─── Interest Tracking (requires login) ───
  app.post("/api/track-interest", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      const { storyId, action } = req.body;
      const interest = await storage.trackInterest({ userId, storyId, action });
      res.json(interest);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/interest-scores", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      const scores = await storage.getInterestScores(userId);
      res.json(scores || { tech: 0, finance: 0, startup: 0, creative: 0, leadership: 0, social: 0 });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // ─── Company Offerings (public read, public create for now) ───
  app.get("/api/offerings", async (req, res) => {
    try {
      const offerings = await storage.getActiveOfferings();
      res.json(offerings);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/offerings/:id", async (req, res) => {
    try {
      const offering = await storage.getCompanyOffering(parseInt(req.params.id));
      if (!offering) return res.status(404).json({ error: "Offering not found" });
      res.json(offering);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/offerings", async (req, res) => {
    try {
      const offering = await storage.createCompanyOffering(req.body);
      res.status(201).json(offering);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // ─── AI Recommendations (requires login) ───
  app.get("/api/recommendations", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      const scores = await storage.getInterestScores(userId);
      const offerings = await storage.getActiveOfferings();

      if (!scores || offerings.length === 0) {
        return res.json([]);
      }

      const topFields: string[] = [];
      const scoreEntries = [
        { field: "tech", score: scores.tech },
        { field: "finance", score: scores.finance },
        { field: "startup", score: scores.startup },
        { field: "creative", score: scores.creative },
        { field: "leadership", score: scores.leadership },
        { field: "social", score: scores.social },
      ];
      scoreEntries.sort((a, b) => b.score - a.score);
      topFields.push(...scoreEntries.slice(0, 3).map(s => s.field));

      const matched = offerings.filter(o =>
        o.careerFields?.some(f => topFields.includes(f.toLowerCase()))
      );

      const unmatched = offerings.filter(o => !matched.includes(o));
      res.json([...matched, ...unmatched.slice(0, 5)]);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // ─── 90-Day Starter Guide (requires login) ───
  app.post("/api/starter-guide", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      const existing = await storage.getStarterGuide(userId);
      if (existing) return res.json(existing);

      const scores = await storage.getInterestScores(userId);
      const interests = await storage.getUserInterests(userId);

      const interestStories = [];
      for (const interest of interests.slice(0, 5)) {
        const story = await storage.getStory(interest.storyId);
        if (story) interestStories.push(story.title);
      }

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are a career coach for "Forge". Generate a personalized 90-day starter guide. Return JSON with:
            - summary: A motivating 2-sentence overview
            - books: Array of 5 objects with {title, author, reason} - real books that align with interests
            - skills: Array of 3 objects with {name, description, resources} - actionable skills to learn
            - actions: Array of 3 objects with {title, description, timeline} - concrete steps to take in 90 days`
          },
          {
            role: "user",
            content: `User interest scores: ${JSON.stringify(scores || {})}
            Stories they explored: ${interestStories.join(", ") || "None yet"}
            Generate a 90-day career starter guide based on these interests.`
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 1500,
      });

      const result = JSON.parse(response.choices[0]?.message?.content || "{}");

      const guide = await storage.createStarterGuide({
        userId,
        books: result.books || [],
        skills: result.skills || [],
        actions: result.actions || [],
        summary: result.summary || "",
      });

      res.json(guide);
    } catch (e: any) {
      console.error("Starter guide error:", e);
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/starter-guide", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      const guide = await storage.getStarterGuide(userId);
      if (!guide) return res.status(404).json({ error: "No guide found" });
      res.json(guide);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  return httpServer;
}
