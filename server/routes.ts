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
  if (!params.language) url.searchParams.set("language", "ja-JP");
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

  const CURATED_MOVIE_IDS = [
    210577,  // マネーボール (Moneyball)
    106646,  // ウルフ・オブ・ウォールストリート (The Wolf of Wall Street)
    64682,   // 華麗なるギャツビー (The Great Gatsby 2013)
    27205,   // インセプション (Inception)
    72105,   // ソーシャル・ネットワーク (The Social Network)
    70160,   // マージン・コール (Margin Call)
    318846,  // ビッグ・ショート (The Big Short)
    157336,  // インターステラー (Interstellar)
    19404,   // プラダを着た悪魔 (The Devil Wears Prada)
    142061,  // マダム・イン・ニューヨーク (English Vinglish)
    508947,  // マイ・インターン (The Intern)
    334541,  // マンチェスター・バイ・ザ・シー (Manchester by the Sea)
  ];

  app.get("/api/tmdb/curated", async (_req, res) => {
    try {
      const movies = await Promise.all(
        CURATED_MOVIE_IDS.map(async (id) => {
          try {
            return await tmdbFetch(`/movie/${id}`);
          } catch {
            return null;
          }
        })
      );
      res.json({ results: movies.filter(Boolean) });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // ─── Google Books API Proxy (public) ───
  app.get("/api/books/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) return res.status(400).json({ error: "Query required" });
      const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=20&printType=books`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Google Books error: ${response.status}`);
      const data = await response.json();
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/books/curated", async (_req, res) => {
    try {
      const queries = [
        "ゼロ・トゥ・ワン ピーター・ティール",
        "7つの習慣 コヴィー",
        "イシューからはじめよ 安宅和人",
        "嫌われる勇気 岸見一郎",
        "ファクトフルネス ハンス・ロスリング",
        "HARD THINGS ベン・ホロウィッツ",
        "思考の整理学 外山滋比古",
        "金持ち父さん貧乏父さん ロバート・キヨサキ",
      ];
      const books = await Promise.all(
        queries.map(async (q) => {
          try {
            const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=1&printType=books`;
            const response = await fetch(url);
            if (!response.ok) return null;
            const data = await response.json();
            return data.items?.[0] || null;
          } catch {
            return null;
          }
        })
      );
      res.json({ items: books.filter(Boolean) });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/books/:id", async (req, res) => {
    try {
      const url = `https://www.googleapis.com/books/v1/volumes/${req.params.id}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Google Books error: ${response.status}`);
      const data = await response.json();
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
            content: `You are a career discovery assistant for "Forge" - a Japanese platform that connects stories (movies, books, real people) to real career opportunities. Analyze the given story and identify career paths, industries, skills, and occupations that appear in or are related to the story. Be specific and actionable. Respond in Japanese. Format your response as JSON with these fields:
            - analysis: A compelling 2-3 paragraph narrative (in Japanese) connecting the story themes to career opportunities
            - careerTags: Array of career fields (from: tech, finance, startup, creative, leadership, social, engineering, healthcare, law, education, media, consulting)
            - occupations: Array of 3-6 objects with {name, nameJa, description, relevance} where name is the English occupation name, nameJa is the Japanese name, description is a brief Japanese explanation of what this occupation does, and relevance is a Japanese sentence explaining how this occupation relates to the story
            - interestScores: Object with scores 0-1 for: tech, finance, startup, creative, leadership, social`
          },
          {
            role: "user",
            content: `Movie: "${story.title}"\nGenres: ${story.genres?.join(", ")}\nOverview: ${story.overview}`
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 1500,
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

      res.json({ analysis: result.analysis, careerTags: result.careerTags, occupations: result.occupations || [] });
    } catch (e: any) {
      console.error("AI analysis error:", e);
      res.status(500).json({ error: e.message });
    }
  });

  // ─── AI Book Analysis (requires login) ───
  app.post("/api/analyze-book", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      const { bookId, title, authors, description, categories } = req.body;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are a career discovery assistant for "Forge" - a Japanese platform that connects stories (movies, books, real people) to real career opportunities. Analyze the given book and identify career paths, industries, skills, and occupations that are related to the book's themes. Be specific and actionable. Respond in Japanese. Format your response as JSON with these fields:
            - analysis: A compelling 2-3 paragraph narrative (in Japanese) connecting the book's themes to career opportunities
            - careerTags: Array of career fields (from: tech, finance, startup, creative, leadership, social, engineering, healthcare, law, education, media, consulting)
            - occupations: Array of 3-6 objects with {name, nameJa, description, relevance} where name is the English occupation name, nameJa is the Japanese name, description is a brief Japanese explanation of what this occupation does, and relevance is a Japanese sentence explaining how this occupation relates to the book
            - interestScores: Object with scores 0-1 for: tech, finance, startup, creative, leadership, social`
          },
          {
            role: "user",
            content: `Book: "${title}"\nAuthors: ${authors || "Unknown"}\nCategories: ${categories?.join(", ") || "N/A"}\nDescription: ${description || "No description available"}`
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 1500,
      });

      const result = JSON.parse(response.choices[0]?.message?.content || "{}");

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

      res.json({ analysis: result.analysis, careerTags: result.careerTags, occupations: result.occupations || [] });
    } catch (e: any) {
      console.error("Book analysis error:", e);
      res.status(500).json({ error: e.message });
    }
  });

  // ─── AI Occupation Detail (requires login) ───
  // TODO: 将来的には relatedSchools / relatedCompanies に課金企業・スクールのみを表示する。
  // offerings テーブルの careerFields と職業名を照合し、アクティブな掲載のみを返す仕組みに変更予定。
  app.post("/api/analyze-occupation", isAuthenticated, async (req, res) => {
    try {
      const { nameJa, name } = req.body;
      if (!nameJa && !name) return res.status(400).json({ error: "Occupation name required" });

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are a career advisor for "Forge" - a Japanese career discovery platform targeting people interested in internships and industry research (インターン・業界研究). Given an occupation, provide detailed career guidance. Respond entirely in Japanese. Format your response as JSON with these fields:
            - overview: A 2-3 paragraph overview of this occupation, what they do day-to-day, and why it matters
            - howToBecome: Array of 3-5 objects with {step, title, description} representing the typical path to enter this career (step is a number starting from 1)
            - requiredSkills: Array of 4-6 objects with {name, level, description} where level is one of "必須", "推奨", "あると有利"
            - qualifications: Array of 2-4 objects with {name, description, difficulty} where difficulty is one of "易", "普通", "難"
            - relatedSchools: Array of 3-5 objects with {name, type, description, url} where type is one of "大学", "大学院", "専門学校", "オンラインスクール", "資格スクール" and url can be null
            - relatedCompanies: Array of 4-6 objects with {name, industry, description, type} where type is one of "大手企業", "スタートアップ", "外資系", "中小企業" - use real Japanese or well-known companies
            - salary: Object with {entry, mid, senior} representing typical annual salary ranges in Japanese yen as strings like "300万〜400万円"
            - outlook: A 1-2 sentence outlook on the future demand for this occupation in Japan`
          },
          {
            role: "user",
            content: `Occupation: ${nameJa || name} (${name || nameJa})`
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 2000,
      });

      const result = JSON.parse(response.choices[0]?.message?.content || "{}");
      res.json(result);
    } catch (e: any) {
      console.error("Occupation analysis error:", e);
      res.status(500).json({ error: e.message });
    }
  });

  // ─── Wikipedia Person API Proxy (public) ───
  app.get("/api/people/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) return res.status(400).json({ error: "Query required" });
      const url = `https://ja.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srnamespace=0&srlimit=20&format=json&origin=*`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Wikipedia error: ${response.status}`);
      const data = await response.json();
      const results = (data.query?.search || []).map((item: any) => ({
        id: item.pageid,
        title: item.title,
        snippet: item.snippet?.replace(/<[^>]*>/g, "") || "",
      }));
      res.json({ results });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/people/curated", async (_req, res) => {
    try {
      const people = [
        "スティーブ・ジョブズ", "孫正義", "イーロン・マスク",
        "渋沢栄一", "松下幸之助", "稲盛和夫",
        "ジェフ・ベゾス", "ビル・ゲイツ",
      ];
      const results = await Promise.all(
        people.map(async (name) => {
          try {
            const url = `https://ja.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(name)}`;
            const response = await fetch(url);
            if (!response.ok) return null;
            const data = await response.json();
            return {
              id: data.pageid,
              title: data.title,
              description: data.description || "",
              extract: data.extract || "",
              thumbnail: data.thumbnail?.source || null,
            };
          } catch {
            return null;
          }
        })
      );
      res.json({ results: results.filter(Boolean) });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/people/:pageId", async (req, res) => {
    try {
      const pageId = req.params.pageId;
      const url = `https://ja.wikipedia.org/w/api.php?action=query&pageids=${pageId}&prop=extracts|pageimages|info&exintro=false&explaintext=true&piprop=original&inprop=url&format=json&origin=*`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Wikipedia error: ${response.status}`);
      const data = await response.json();
      const page = data.query?.pages?.[pageId];
      if (!page || page.missing !== undefined) {
        return res.status(404).json({ error: "Person not found" });
      }
      res.json({
        id: page.pageid,
        title: page.title,
        extract: page.extract || "",
        thumbnail: page.original?.source || null,
        url: page.fullurl || null,
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // ─── AI Person Analysis (requires login) ───
  app.post("/api/analyze-person", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      const { name, extract } = req.body;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are a career discovery assistant for "Forge" - a Japanese platform that connects stories (movies, books, real people) to real career opportunities. Analyze the given real person's career and identify career paths, industries, skills, and occupations related to their life and achievements. Be specific and actionable. Respond in Japanese. Format your response as JSON with these fields:
            - analysis: A compelling 2-3 paragraph narrative (in Japanese) connecting this person's career journey to career opportunities for young professionals
            - careerTags: Array of career fields (from: tech, finance, startup, creative, leadership, social, engineering, healthcare, law, education, media, consulting)
            - occupations: Array of 3-6 objects with {name, nameJa, description, relevance} where name is the English occupation name, nameJa is the Japanese name, description is a brief Japanese explanation of what this occupation does, and relevance is a Japanese sentence explaining how this occupation relates to the person
            - interestScores: Object with scores 0-1 for: tech, finance, startup, creative, leadership, social
            - keyLessons: Array of 3 strings - key career lessons from this person's life (in Japanese)`
          },
          {
            role: "user",
            content: `Person: "${name}"\nBio: ${extract?.slice(0, 2000) || "No detailed biography available"}`
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 1500,
      });

      const result = JSON.parse(response.choices[0]?.message?.content || "{}");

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

      res.json({ analysis: result.analysis, careerTags: result.careerTags, occupations: result.occupations || [], keyLessons: result.keyLessons || [] });
    } catch (e: any) {
      console.error("Person analysis error:", e);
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

  // ─── User Role (requires login) ───
  app.get("/api/user-role", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      const role = await storage.getUserRole(userId);
      res.json(role || { role: "user", companyName: null });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/user-role", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      const { role, companyName } = req.body;
      const result = await storage.setUserRole({ userId, role, companyName });
      res.json(result);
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
      const userId = (req as any).user?.claims?.sub;
      if (userId && req.body.companyName) {
        await storage.setUserRole({ userId, role: "company", companyName: req.body.companyName });
      }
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
