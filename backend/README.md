# DentalCare Pro Backend

The backend is an ES module Express API. The SQLite driver is installed for future persistence work; appointment and database functionality are not part of this foundation.

## Requirements

- Node.js 22.18 or newer
- npm

## Setup

From the repository root:

```powershell
cd backend
npm install
Copy-Item .env.example .env
npm run dev
```

The API listens on `http://localhost:3000` by default. Configure `PORT` and `NODE_ENV` in `.env` to change the port or runtime environment. Development mode logs each completed request.

## Endpoints

- `GET /api/health` — returns `{"status":"ok"}` when the API is available.

Errors use a JSON response with an `error.message` field. Unknown routes return HTTP 404; invalid JSON request bodies return HTTP 400.

## Commands

- `npm run dev` — start with Node.js watch mode.
- `npm start` — start the API.
- `npm test` — run the backend tests.
