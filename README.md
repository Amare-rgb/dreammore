# DreamMore Attendance & Certificate System

A real, functional attendance-tracking and certification platform for DreamMore.
Users register, apply to events, sign in to mark attendance each day they attend,
and automatically receive a downloadable certificate once they've attended the
required number of sessions (5 by default, configurable per event). One admin
account manages everything: creating events, reviewing rosters, and monitoring
attendance and certificates.

**Stack**
- Frontend: Next.js 16 (App Router) + TypeScript + Tailwind CSS v4
- Backend: Node.js + Express 5 + Prisma ORM
- Database: PostgreSQL
- Auth: JWT (stateless, stored in localStorage on the client)

---

## 1. How the system works

- **Registration** — A user signs up once with name, job title, phone, and
  email. This profile is reused everywhere afterward.
- **Events** — Only the admin creates events (title, description, start date,
  and how many attended dates are required for a certificate — 5 by default).
- **Applying** — A user must apply/register to an event before they can mark
  attendance for it.
- **Marking attendance** — Each day a user attends, they open the event,
  confirm their auto-filled details, draw a signature on a signature pad, and
  submit. One attendance record per user per event per calendar day.
- **Certificates** — The moment a user's attendance count for an event hits
  the event's required threshold, a certificate is generated automatically
  (no button to click). It includes a unique code (e.g. `DM-2026-7F3K9Q`) that
  anyone can verify at `/verify`, no login required.
- **Admin** — A single seeded admin account. The admin can create/close/delete
  events, view every registrant's roster and attendance (with signatures), see
  all users, and see every certificate ever issued.

---

## 2. Project structure

```
dreammore/
├── backend/              Express API + Prisma + PostgreSQL
│   ├── prisma/
│   │   ├── schema.prisma    Data model
│   │   └── seed.js          Creates the one admin account
│   ├── src/
│   │   ├── controllers/     Route handlers
│   │   ├── routes/          Express routers
│   │   ├── middleware/      Auth guard + error handler
│   │   ├── lib/prisma.js    Prisma client singleton
│   │   ├── utils/           JWT + certificate code helpers
│   │   ├── app.js           Express app config
│   │   └── server.js        Entry point
│   └── .env.example
├── frontend/              Next.js app
│   └── src/
│       ├── app/              Pages (App Router)
│       ├── components/       Shared UI + SignaturePad + CertificateView
│       ├── lib/               API client + AuthContext
│       ├── hooks/             useRequireAuth route guard
│       └── types/             Shared TypeScript types
└── docker-compose.yml      Spins up Postgres + backend + frontend together
```

---

## 3. Quick start with Docker (recommended)

This is the fastest way to see the whole system running.

```bash
cd dreammore
docker compose up --build
```

This will:
1. Start PostgreSQL
2. Run Prisma migrations against it
3. Seed the one admin account (from the env vars in `docker-compose.yml`)
4. Start the backend API on **http://localhost:4000**
5. Start the frontend on **http://localhost:3000**

Then open **http://localhost:3000** and either register a new user account or
log in as the admin:

```
Email:    admin@dreammore.et
Password: ChangeMe123!
```

**Change the admin password** before any real use — edit `ADMIN_PASSWORD` in
`docker-compose.yml` (or `backend/.env` if running manually) and re-run the
seed (`docker compose run backend node prisma/seed.js`, or `npm run seed`
locally). The seed is safe to re-run; it updates the existing admin rather
than creating a duplicate.

---

## 4. Manual setup (without Docker)

### 4.1 PostgreSQL

Install PostgreSQL locally, or use any hosted Postgres (Supabase, Neon,
Railway, etc). Create a database and note its connection string.

### 4.2 Backend

```bash
cd backend
cp .env.example .env
# Edit .env: set DATABASE_URL to your real Postgres connection string,
# and set a real JWT_SECRET (any long random string).

npm install
npx prisma generate
npx prisma migrate dev --name init   # creates all tables
npm run seed                          # creates the one admin account

npm run dev      # starts on http://localhost:4000
```

### 4.3 Frontend

```bash
cd frontend
cp .env.example .env.local   # if not already present, set NEXT_PUBLIC_API_URL
npm install
npm run dev       # starts on http://localhost:3000
```

Visit **http://localhost:3000**.

---

## 5. Environment variables

### Backend (`backend/.env`)

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Long random string used to sign auth tokens |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| `PORT` | API port (default `4000`) |
| `FRONTEND_URL` | Used for CORS — your frontend's URL |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | Used only by `prisma/seed.js` to create the one admin account |

### Frontend (`frontend/.env.local`)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the backend API, e.g. `http://localhost:4000` |

---

## 6. Notes on this build environment

This codebase was written in a sandboxed environment without general internet
access, so two things were verified differently than normal:

- **Prisma engines / PostgreSQL**: `npx prisma generate` and an actual DB
  connection couldn't be exercised here (no network access to
  `binaries.prisma.sh`, no local Postgres). The schema and every query were
  written and double-checked by hand against the Prisma v7 API. Run
  `npx prisma generate` and `npx prisma migrate dev` yourself the first time —
  standard Prisma workflow, nothing custom required.
- **Fonts**: `globals.css` currently uses system font stacks instead of
  `next/font/google` (Fraunces + Inter) because Google Fonts wasn't reachable
  during the build. The full Next.js app builds and type-checks cleanly as-is.
  To get the original Fraunces/Inter pairing the design was built around, see
  the comment at the top of `frontend/src/app/globals.css` — it's a five-line
  change in `layout.tsx`.

Everything else — the Express API, all routes/controllers, the React/Next.js
frontend, and the production build — was fully written, type-checked, linted,
and built successfully in this environment.

---

## 7. Default admin credentials

Set in `backend/.env` (or `docker-compose.yml`) under `ADMIN_EMAIL` /
`ADMIN_PASSWORD`, applied by `npm run seed`. Change these before deploying
anywhere real.
