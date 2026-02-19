# Forge - Career Discovery Through Stories

## Overview
Forge is a career discovery platform that bridges stories (movies, books, real people) to real career opportunities. Users explore content they're drawn to, and AI analyzes their interests to recommend relevant internships, courses, and programs. Companies can self-register their offerings through a subscription-based system.

## Recent Changes
- 2026-02-19: TMDb API全リクエストにlanguage=ja-JPを追加（あらすじ・タイトル・ジャンル日本語化）
- 2026-02-19: ランディングページに映画・書籍・人物の3セクション追加
- 2026-02-19: Occupation detail page with AI analysis (skills, qualifications, schools, companies, salary)
- 2026-02-19: Clickable occupations in movie/book/person detail pages → occupation detail
- 2026-02-19: Wikipedia API integration for real people (search, curated, detail page with AI analysis)
- 2026-02-19: User role management (user_roles table) with role-aware sidebar navigation
- 2026-02-19: Explore page now has 3 tabs: movies, books, people
- 2026-02-18: Initial build with all core features, full Japanese localization

## Future Plans
- 職業詳細ページの「関連するスクール」「関連する企業」は、将来的に課金企業のみを表示する予定
  - offerings テーブルの careerFields と職業名を照合し、アクティブな掲載のみを返す仕組みに変更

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
- `/` - Landing page with cinematic hero, user/company login split, curated career movies
- `/explore` - Movie/book/people browsing with tabs and search
- `/story/:tmdbId` - Movie detail with AI career analysis + clickable occupations
- `/book/:bookId` - Book detail with AI career analysis + clickable occupations
- `/person/:pageId` - Person detail (Wikipedia) with AI career analysis + clickable occupations
- `/occupation/:nameJa/:name` - Occupation detail with AI-generated career guidance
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
- `GET /api/people/curated` - Curated business leaders
- `GET /api/people/search?q=` - People search (Wikipedia)
- `GET /api/people/:pageId` - Person details (Wikipedia)
- `POST /api/stories/import-tmdb` - Import movie to DB
- `POST /api/analyze-story` - AI career analysis for movies (login required)
- `POST /api/analyze-book` - AI career analysis for books (login required)
- `POST /api/analyze-person` - AI career analysis for people (login required)
- `POST /api/analyze-occupation` - AI occupation detail (login required)
- `GET /api/user-role` - Get user role (login required)
- `POST /api/user-role` - Set user role (login required)
- `GET /api/interest-scores` - User interest scores (login required)
- `POST /api/offerings` - Register company offering (auto-sets company role)
- `GET /api/recommendations` - Matched recommendations (login required)
- `POST /api/starter-guide` - Generate 90-day guide (login required)
- `GET /api/starter-guide` - Get existing guide (login required)

### Secrets Required
- `TMDB_API_TOKEN` - TMDb API bearer token
- `AI_INTEGRATIONS_OPENAI_API_KEY` - OpenAI API key (auto-managed)
- `SESSION_SECRET` - Session encryption secret
