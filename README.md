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

The API listens on port `3000` by default. Set `PORT` to use another port. Check `http://localhost:3000/api/health` for the starter health endpoint. Use `npm start` to run without watch mode.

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
    database/
    middleware/
    migrations/
    routes/
    scripts/
    seeds/
shared/
  demo-content.mjs   Demonstration doctors, services and clinic details used by both apps
```

The frontend is a strict TypeScript React/Vite application with a complete public site; admin pages are placeholders. The backend is an ES module Express API with a SQLite database foundation (connection module, migration runner, and init/status scripts). Appointment endpoints, authentication, and deployment configuration are not included yet.
