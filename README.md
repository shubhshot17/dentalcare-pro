# DentalCare Pro

The foundation for a full-stack dental clinic website. The frontend and backend are separate applications and can be installed and run independently.

## Requirements

- Node.js 22.18 or newer
- npm

## Frontend

```powershell
cd frontend
npm install
npm run dev
```

Create a production build with `npm run build`.
Run the TypeScript and React lint checks with `npm run lint`.

The frontend includes React Router, Tailwind CSS, Motion, Lucide icons, React Hook Form with Zod resolvers, and an Axios client. Set `VITE_API_BASE_URL` as shown in `frontend/.env.example` to configure the API base URL.

## Backend

```powershell
cd backend
npm install
npm run dev
```

The API listens on port `3000` by default. Set `PORT` to use another port. API endpoints are under `/api/v1`; check `http://localhost:3000/api/v1/health` for the health endpoint (and `/api/v1/health/ready` / `/api/v1/health/database` for database connectivity). Use `npm start` to run without watch mode.

The backend is a modular Express API: versioned routes (`src/routes`), thin controllers (`src/controllers`), services (`src/services`), named request validation (`src/validation`), centralised responses and error handling (`src/core`, `src/middleware/error-handler.js`), Helmet security headers, an explicit CORS allowlist (`CORS_ORIGINS`), JSON body size limits (`JSON_BODY_LIMIT`), and structured request logging with request IDs. Business resource endpoints are not implemented yet. See `backend/README.md` for the architecture and environment variables.

The backend uses SQLite through `better-sqlite3`. Run `npm run db:init` (or `npm run db:migrate`) to create the database and apply migrations, or `npm run db:status` to inspect it; the server also applies pending migrations on startup. Run `npm run db:seed` to load the fictional demonstration data (six demonstration doctors, ten dental services, clinic settings, and a few labelled sample appointments and contact enquiries) and `npm run db:seed:status` to inspect it. The seed is safe to run repeatedly and never changes existing records. Set `DATABASE_PATH` to change the database file location (default `data/dentalcare.sqlite`). See `backend/README.md` for details.

## Project structure

```text
frontend/
  src/
    assets/
    components/
    hooks/
    layouts/
    pages/
    services/
    types/
backend/
  src/
    config/
    controllers/
    core/            HTTP status codes, ApiError, response envelope helpers
    database/
    middleware/      request ID, Helmet, CORS, logging, validation, body limit, 404, error handler
    migrations/
    routes/          versioned routers (routes/v1/index.js is mounted at /api/v1)
    scripts/
    seeds/
    services/        health service, database connectivity check
    utils/           structured logger
    validation/      validators + named registry
shared/
  demo-content.mjs   Demonstration doctors, services and clinic details used by both apps
```

The frontend is a strict TypeScript React/Vite application with a complete public site; admin pages are placeholders. The backend is an ES module Express API with a SQLite database foundation (connection module, migration runner, and init/status scripts) and a versioned REST API foundation (routes, controllers, services, validation, centralised responses and errors, security middleware, logging, health and database checks). Business endpoints, authentication, and deployment configuration are not included yet.
