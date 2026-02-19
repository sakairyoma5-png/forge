# Forge - Career Discovery Through Stories

## Overview
Forge is a career discovery platform that bridges stories (movies, books, real people) to real career opportunities. Users explore content they're drawn to, and AI analyzes their interests to recommend relevant internships, courses, and programs. Companies can self-register their offerings through a subscription-based system.

## Recent Changes
- 2026-02-19: Added login button to landing page hero section
- 2026-02-19: Landing page now shows curated business/career movies instead of random trending
- 2026-02-19: AI analysis now extracts and displays occupations from movies/books
- 2026-02-19: Added Google Books API integration with book search, curated books, and book detail pages
- 2026-02-19: Explore page now has movie/book tabs for browsing both content types
- 2026-02-18: Replit Auth integration (Google, GitHub, Apple, email/password)
- 2026-02-18: Database migrated from sessionId to userId for authenticated user data
- 2026-02-18: Initial build with all core features, full Japanese localization

## User Preferences
- Project name: "Forge"
- Cinematic dark mode UI with purple accent colors (hsl 262 65% 58%)
- TMDb API free tier (non-commercial use)
- Companies self-register with monthly/annual subscriptions
- Internal interest scoring hidden from users
- UI language: Japanese (国内向け)
- Target: インターンや業界研究をしたい人向け (career/internship seekers)

## Project Architecture

### Tech Stack
- Frontend: React + Vite + TailwindCSS + ShadCN UI
- Backend: Express.js
- Database: PostgreSQL (Drizzle ORM)
- AI: OpenAI GPT-4o-mini
- Movie Data: TMDb API
- Book Data: Google Books API (free, no API key required)
- Auth: Replit Auth (OpenID Connect)

### Key Files
- `shared/schema.ts` - Database schema (stories, interests, scores, offerings, guides)
- `server/routes.ts` - API routes (TMDb proxy, Books proxy, AI analysis, company CRUD, recommendations)
- `server/storage.ts` - Storage interface and database operations
- `server/replit_integrations/auth/` - Replit Auth integration
- `client/src/App.tsx` - Main app with sidebar layout (landing page uses full-bleed hero)
- `client/src/hooks/use-auth.ts` - Auth hook for frontend
- `client/src/components/app-sidebar.tsx` - Sidebar with login/logout and user avatar
- `client/src/lib/tmdb.ts` - TMDb image URL helpers

### Pages
- `/` - Landing page with cinematic hero, login button, curated career movies
- `/explore` - Movie/book browsing with tabs and search
- `/story/:tmdbId` - Movie detail with AI career analysis + occupations
- `/book/:bookId` - Book detail with AI career analysis + occupations
- `/company/register` - Company registration portal
- `/recommendations` - AI-matched opportunity feed (login required)
- `/guide` - 90-day personalized starter guide (login required)

### API Endpoints
- `GET /api/tmdb/trending` - Trending movies
- `GET /api/tmdb/curated` - Curated business/career movies
- `GET /api/tmdb/search?q=` - Movie search
- `GET /api/tmdb/movie/:id` - Movie details
- `GET /api/books/curated` - Curated business/career books
- `GET /api/books/search?q=` - Book search
- `GET /api/books/:id` - Book details
- `POST /api/stories/import-tmdb` - Import movie to DB
- `POST /api/analyze-story` - AI career analysis for movies (login required)
- `POST /api/analyze-book` - AI career analysis for books (login required)
- `GET /api/interest-scores` - User interest scores (login required)
- `POST /api/offerings` - Register company offering
- `GET /api/recommendations` - Matched recommendations (login required)
- `POST /api/starter-guide` - Generate 90-day guide (login required)
- `GET /api/starter-guide` - Get existing guide (login required)

### Secrets Required
- `TMDB_API_TOKEN` - TMDb API bearer token
- `AI_INTEGRATIONS_OPENAI_API_KEY` - OpenAI API key (auto-managed)
- `SESSION_SECRET` - Session encryption secret
