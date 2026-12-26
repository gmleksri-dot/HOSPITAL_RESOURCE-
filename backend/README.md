# MediResource Backend

Phase 01 Express.js + MySQL API foundation for **MediResource — Smart Hospital Resource Management System**.

## Tech Stack

- Node.js (CommonJS)
- Express.js
- MySQL (`mysql2/promise`)
- `dotenv`, `cors`, `helmet`, `morgan`, `express-rate-limit`, `express-validator`
- `bcryptjs`, `jsonwebtoken` (installed for upcoming auth phase)
- `nodemon` (development)

## Folder Structure

```text
backend/
  src/
    config/         env.js, db.js
    controllers/    healthController.js
    routes/         index.js, healthRoutes.js
    services/       (Phase 02+)
    repositories/   (Phase 02+)
    middleware/     errorHandler.js, notFound.js, requestLogger.js
    validators/     (Phase 02+)
    utils/          AppError.js, apiResponse.js, asyncHandler.js
    app.js
  database/         schema.sql, seed.sql (placeholders)
  tests/            health.test.js
  .env.example
  .gitignore
  package.json
  server.js
  README.md
```

## Setup

```powershell
cd backend
npm install
copy .env.example .env
```

Update `.env` with your local MySQL credentials and a strong random `JWT_SECRET`.

## Environment Variables

- `PORT` (default `5000`)
- `NODE_ENV` (`development` | `production`)
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `CORS_ORIGIN` (default `http://localhost:5173`)
- `JWT_SECRET`, `JWT_EXPIRES_IN`

## Starting MySQL

Ensure your local MySQL server is running (e.g., via Windows Services, MySQL Workbench, or XAMPP/Laragon) and create the `hospital_resource_db` database when ready for Phase 02.

## Run Development Server

```powershell
cd backend
npm run dev
```

## Health Endpoints

- `GET /api/health` — Returns `{ success: true, message: "MediResource API is running", data: { service: "mediresource-backend", status: "ok" } }`
- `GET /api/health/database` — Runs `SELECT 1` against MySQL; returns `200` when connected or `503` if MySQL is unavailable.

## Tests

```powershell
cd backend
npm test
```

## Known Blockers

- Phase 01 does not include database schema tables or seed data (`schema.sql` and `seed.sql` are placeholders).
- If local MySQL is not running or configured in `.env`, `/api/health/database` will return HTTP `503`.
