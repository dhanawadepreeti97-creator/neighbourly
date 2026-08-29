# Neighbourly

> Share locally. Save money. Build community.

A platform for neighbours to lend and borrow useful household items — reducing waste, saving money, and strengthening communities.

---

## Project Structure

```
project/
├── frontend/               # Vite + React + TypeScript SPA
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Route-level page components
│   │   ├── context/        # React context (AppContext)
│   │   ├── services/       # API client + data helpers
│   │   ├── data/           # Mock data (dev only)
│   │   ├── types/          # Shared TypeScript types
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── public/
│   ├── .env                # Local env vars (git-ignored)
│   ├── .env.example        # Committed template
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── backend/                # Node.js + Express + TypeScript REST API
│   ├── src/
│   │   ├── config/
│   │   │   └── db.ts       # MongoDB connection via Mongoose
│   │   ├── controllers/    # Request handlers (one per feature)
│   │   ├── middleware/
│   │   │   ├── errorHandler.ts
│   │   │   └── notFound.ts
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/
│   │   │   └── healthRoutes.ts
│   │   ├── services/       # Business logic (no DB calls in routes)
│   │   ├── utils/          # Shared helpers
│   │   └── server.ts       # Express app entry point
│   ├── .env                # Local env vars (git-ignored)
│   ├── .env.example        # Committed template
│   ├── package.json
│   └── tsconfig.json
│
├── .gitignore
├── package.json            # Root scripts (runs both via concurrently)
└── README.md
```

---

## Requirements

- **Node.js** v18 or later
- **npm** v9 or later
- **MongoDB** — local instance or [MongoDB Atlas](https://www.mongodb.com/atlas) free tier

---

## Installation

```bash
# 1. Clone the repository
git clone <repo-url>
cd project

# 2. Install all dependencies (frontend + backend)
npm run install:all

# 3. Configure environment variables (see below)
```

---

## Environment Variables

### Frontend — `frontend/.env`

Copy `frontend/.env.example` to `frontend/.env`:

```bash
cp frontend/.env.example frontend/.env
```

| Variable       | Default                        | Description              |
|----------------|--------------------------------|--------------------------|
| `VITE_API_URL` | `http://localhost:5000/api`    | Backend API base URL     |

### Backend — `backend/.env`

Copy `backend/.env.example` to `backend/.env`:

```bash
cp backend/.env.example backend/.env
```

| Variable       | Default                        | Description                          |
|----------------|--------------------------------|--------------------------------------|
| `PORT`         | `5000`                         | Port the API server listens on       |
| `MONGODB_URI`  | _(empty)_                      | MongoDB connection string            |
| `CLIENT_URL`   | `http://localhost:5173`        | Frontend URL allowed by CORS         |
| `NODE_ENV`     | `development`                  | Runtime environment                  |

> **Security:** Never commit `.env` files. `MONGODB_URI` must never be exposed to the frontend.

---

## Running the Project

### Run frontend and backend together

```bash
npm run dev
```

This uses `concurrently` to start both servers with colour-coded output.

### Run frontend only

```bash
npm run client
# or, from inside frontend/:
cd frontend && npm run dev
```

Vite dev server starts at **http://localhost:5173**

### Run backend only

```bash
npm run server
# or, from inside backend/:
cd backend && npm run dev
```

Express API starts at **http://localhost:5000**

---

## Build

```bash
# Build both frontend and backend
npm run build

# Frontend build only (outputs to frontend/dist/)
cd frontend && npm run build

# Backend build only (outputs to backend/dist/)
cd backend && npm run build
```

---

## MongoDB Configuration

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas) (or run a local MongoDB instance).
2. Copy the connection string into `backend/.env`:

```
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/neighbourly?retryWrites=true&w=majority
```

If `MONGODB_URI` is left empty the backend still starts — it logs a warning and skips the database connection, which is useful for testing the API layer without a database.

---

## Available API Endpoints

| Method | Endpoint       | Description                          |
|--------|----------------|--------------------------------------|
| GET    | `/api/health`  | Server health check + DB status      |

Example response:

```json
{
  "success": true,
  "message": "Neighbourly API is running",
  "timestamp": "2026-08-26T00:00:00.000Z",
  "environment": "development",
  "database": "disconnected"
}
```

---

## Tech Stack

| Layer     | Technology                                      |
|-----------|-------------------------------------------------|
| Frontend  | React 18, TypeScript, Vite, Tailwind CSS        |
| Icons     | Lucide React                                    |
| Routing   | React Router DOM v6                             |
| Backend   | Node.js, Express 4, TypeScript                  |
| Database  | MongoDB via Mongoose                            |
| Dev tools | ts-node-dev, concurrently, ESLint               |
