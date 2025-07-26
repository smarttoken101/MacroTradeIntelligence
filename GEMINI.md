# Project Context for Gemini

This is a full-stack financial analysis platform that uses multiple AI agents to automatically analyze market news and generate trading insights.

## Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **UI Components**: Shadcn/ui, Radix UI
- **State Management**: TanStack Query
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **AI**: Google Gemini-2.5-pro API
- **Real-Time**: WebSockets

## Common Commands

- **Install Dependencies:** `npm install`
- **Set up database:** `npm run db:push`
- **Run Dev Server:** `npm run dev` (App runs at http://localhost:5000)
- **Run Tests:** `npm test` (Assumed, not specified in README)
- **Lint Code:** `npm run lint` (Assumed, not specified in README)
- **Build Project:** `npm run build` (Assumed, not specified in README)

## Architecture

- **Frontend (`client/`):** React with Vite. UI components are in `client/src/components/ui`.
- **Backend (`server/`):** Node.js with a modular service architecture for news, AI agents, and reporting.
- **Database:** PostgreSQL. The schema is defined with Drizzle ORM and the shared schema is in `shared/schema.ts`.
- **API:** RESTful API with endpoints like `POST /api/analysis` and `GET /api/analysis/:id`.

## Environment Variables

The application requires the following environment variables to be set in a `.env` file:

- `DATABASE_URL`: The connection string for the PostgreSQL database.
- `GEMINI_API_KEY`: Your API key for the Google Gemini service.
- `NEWS_API_KEY`: Optional API key for a news service.