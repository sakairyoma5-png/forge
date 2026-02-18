# Forge - Career Discovery Through Stories

## Overview
Forge is a career discovery platform that bridges stories (movies, real people, books) to real career opportunities. Users explore content they're drawn to, and AI analyzes their interests to recommend relevant internships, courses, and programs. Companies can self-register their offerings through a subscription-based system.

## Recent Changes
- 2026-02-18: Initial build complete with all core features
- 2026-02-18: UI fully localized to Japanese (国内向け)
- Sidebar navigation added for multi-page layout
- TMDb API integration for real movie data
- OpenAI integration for AI career analysis
- Company registration portal with subscription plans (¥4,900/月, ¥39,900/年)

## User Preferences
- Project name: "Forge"
- Cinematic dark mode UI with purple accent colors (hsl 262 65% 58%)
- TMDb API free tier (non-commercial use)
- Companies self-register with monthly/annual subscriptions
- Internal interest scoring hidden from users
- UI language: Japanese (国内向け)

## Project Architecture

### Tech Stack
- Frontend: React + Vite + TailwindCSS + ShadCN UI
- Backend: Express.js
- Database: PostgreSQL (Drizzle ORM)
- AI: OpenAI GPT-4o-mini
- Movie Data: TMDb API

### Key Files
- `shared/schema.ts` - Database schema (stories, interests, scores, offerings, guides)
- `server/routes.ts` - API routes (TMDb proxy, AI analysis, company CRUD, recommendations)
- `server/storage.ts` - Storage interface and database operations
- `client/src/App.tsx` - Main app with sidebar layout (landing page uses full-bleed hero)
- `client/src/components/app-sidebar.tsx` - Sidebar navigation
- `client/src/components/theme-provider.tsx` - Dark/light theme toggle
- `client/src/lib/session.ts` - Anonymous session management
- `client/src/lib/tmdb.ts` - TMDb image URL helpers

### Pages
- `/` - Landing page with cinematic hero
- `/explore` - Movie browsing and search
- `/story/:tmdbId` - Story detail with AI career analysis
- `/company/register` - Company registration portal
- `/recommendations` - AI-matched opportunity feed
- `/guide` - 90-day personalized starter guide

### API Endpoints
- `GET /api/tmdb/trending` - Trending movies
- `GET /api/tmdb/search?q=` - Movie search
- `GET /api/tmdb/movie/:id` - Movie details
- `POST /api/stories/import-tmdb` - Import movie to DB
- `POST /api/analyze-story` - AI career analysis
- `GET /api/interest-scores/:sessionId` - User interest scores
- `POST /api/offerings` - Register company offering
- `GET /api/recommendations/:sessionId` - Matched recommendations
- `POST /api/starter-guide` - Generate 90-day guide
- `GET /api/starter-guide/:sessionId` - Get existing guide

### Secrets Required
- `TMDB_API_TOKEN` - TMDb API bearer token
- `AI_INTEGRATIONS_OPENAI_API_KEY` - OpenAI API key (auto-managed)
