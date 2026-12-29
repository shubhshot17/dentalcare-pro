# DentalCare Pro

The foundation for a full-stack dental clinic website. The frontend and backend are separate applications and can be installed and run independently.

## Requirements

- Node.js 22.12 or newer
- npm

## Frontend

```powershell
cd frontend
npm install
npm run dev
```

Create a production build with `npm run build`.

## Backend

```powershell
cd backend
npm install
npm run dev
```

The API listens on port `3000` by default. Set `PORT` to use another port. Check `http://localhost:3000/api/health` for the starter health endpoint. Use `npm start` to run without watch mode.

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
    routes/
```

The frontend is a strict TypeScript React/Vite application with an empty app entry point. The backend is an ES module Express API. No clinic UI, database integration, authentication, or deployment configuration is included yet.
