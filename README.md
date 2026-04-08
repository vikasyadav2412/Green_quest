# GreenQuest Edu — Full-stack setup

This repository contains:

- **`frontend/`** — React (Vite) client with Axios and Socket.io client  
- **`backend/`** — Node.js + Express + MySQL + Socket.io API  

## Prerequisites

- Node.js 18+  
- MySQL 8+ (or compatible)  

## 1. Database

Create the schema and tables:

```bash
mysql -u root -p < backend/config/database.sql
```

Create `backend/.env` from `backend/.env.example` and set `DB_PASSWORD`, `JWT_SECRET`, and optional `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

## 2. Backend

```bash
cd backend
npm install
npm run seed
npm run dev
```

The API listens on **http://localhost:5000** (default). Health check: `GET http://localhost:5000/health`.

- Seed creates games/chapters from `backend/seed/*.json`, achievements, today’s daily challenge, and an **admin** user (see `.env.example`).  
- Log in as admin in the app using the seeded admin email/password.

## 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Vite runs on **http://localhost:5173** and proxies `/api` and `/socket.io` to the backend.

Optional `frontend/.env`:

```env
VITE_API_URL=/api
VITE_SOCKET_URL=http://localhost:5000
```

## 4. API overview

| Area | Routes |
|------|--------|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Games | `GET /api/games`, `GET /api/games/by-slug/:slug`, admin `POST/PUT/DELETE /api/games` |
| Chapters | `GET /api/chapters`, `GET /api/chapters/:id`, admin `POST /api/chapters` |
| Progress | `GET /api/progress`, `POST /api/progress/update` (JWT) |
| Leaderboard | `GET /api/leaderboard` |
| Chat history | `GET /api/chat/messages?room=global` |
| Notifications | `GET /api/notifications`, etc. |
| Socket.io | Chat (`chat:message`), leaderboard/progress refresh events |

## 5. Default accounts

After `npm run seed`, use the admin credentials from `backend/.env` (defaults in `.env.example`). Register students via the app; teachers can be created via admin API `POST /api/users/teachers` (admin JWT required).

## 6. Project layout

```
backend/
  config/        database.sql, database.js, jwt
  controllers/
  middleware/
  models/        (optional; logic uses SQL in controllers)
  routes/
  sockets/
  scripts/seed.js
  seed/          games.json, chapters.json (generated / copied)
  server.js

frontend/
  src/
    api/         client.js, socket.js
    contexts/    AuthContext, ProgressContext
    components/
    pages/
```

Run **backend** and **frontend** in two terminals for local development.
