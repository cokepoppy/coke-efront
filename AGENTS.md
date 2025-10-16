# Repository Guidelines

## Project Structure & Module Organization
- `client/` — Vite + React SPA. Source in `client/src/` (`App.jsx`, `pages/*`, `api.js`); build in `client/dist/`; config in `vite.config.js`.
- `server/` — Express + MySQL API. Source in `server/src/` (`index.js`, `db.js`, `init.js`, `seed.js`); SQL in `server/scripts/` (`schema.sql`, `seed.sql`); Dockerfile and `.env.example` included.
- `doc/` — UI sketches and reference images.
- `docker-compose.yml` — Local stack (MySQL + server). Frontend runs separately.

## Build, Test, and Development Commands
- Docker stack: from repo root `docker compose up -d --build` (starts MySQL on `3310`, API on `:3001`).
- Server: `cd server && npm i`, then `npm run init` (apply schema) → `npm run seed` (sample data) → `npm run dev` (nodemon) or `npm start`.
- Client: `cd client && npm i && npm run dev` (Vite dev server). Optional: `npm run build` → `npm run preview`.
- Configuration: copy `server/.env.example` to `server/.env`. Frontend may set `VITE_API_BASE` (defaults to `http://localhost:3001/api`).

## Coding Style & Naming Conventions
- JavaScript/JSX with ES Modules; 2‑space indent, single quotes, no semicolons, avoid trailing commas; match existing style.
- React components in `PascalCase` under `client/src/pages/` (e.g., `Funds.jsx`). Utilities/hooks in `camelCase` (e.g., `api.js`).
- Keep API routes RESTful and plural (e.g., `/api/funds`, `/api/deals`).

## Testing Guidelines
- No automated tests yet. Recommended:
  - Client: Vitest + React Testing Library (`client/src/**/*.test.jsx`).
  - Server: Jest + supertest (`server/__tests__/*.test.js`).
- Minimum: verify `GET /api/health` and key CRUD endpoints. If adding tests, wire `npm test` in each package.

## Commit & Pull Request Guidelines
- Use Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`.
- PRs should include a concise description, linked issue, UI screenshots (when applicable), local run/verify steps, and notes on DB schema/seed changes.
- Keep changes scoped (client/server separated when possible). Update `README.md` if commands or env change.

## Security & Configuration Tips
- Do not commit secrets; `.env` is ignored. Document new env vars in `server/.env.example`.
- Local MySQL credentials are for dev only; rotate in non‑dev.
- Prefer parameterized queries (via `mysql2`) and validate request bodies on the server.

