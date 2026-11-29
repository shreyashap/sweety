# Sweety – Blood Glucose Tracker

Sweety records up to four blood glucose readings per day and shows daily and monthly reports.

## Project structure

```text
backend/    Express API, PostgreSQL schema, and tests
frontend/   React + Tailwind UI
```

## Backend setup

```bash
cd backend
cp .env.example .env
npm install
```

Create an empty PostgreSQL database, put its connection string in `.env` as `DATABASE_URL`, then apply the schema:

```bash
set -a && source .env && set +a && psql "$DATABASE_URL" -f db/schema.sql
```

Start Redis locally (default `redis://localhost:6379`) and the API on `http://localhost:3000`:

```bash
npm run dev
```

Seed one demo user with 14 days of readings:

```bash
npm run seed:demo
```

Demo login: `demo@sweety.test` / `Demo12345`.

## Frontend setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Set `VITE_API_URL` to the backend API base URL, including `/api`. For local development use `http://localhost:3000/api`; on Vercel use `https://<your-backend-domain>/api`. This value is baked into the build, so set it before deploying and redeploy after changing it.

The backend `CLIENT_ORIGIN` must match the frontend origin exactly.

## Assumptions

- Dates are stored as local calendar dates in `YYYY-MM-DD` format.
- The four slots are `morning_fasting`, `after_breakfast`, `after_lunch`, and `after_dinner`.
- “Monthly” means the full calendar month containing the selected date.
- Auth uses a JWT stored in an `httpOnly` cookie.

## Useful commands

```bash
cd backend && npm test
cd frontend && npm run lint && npm run build
```
