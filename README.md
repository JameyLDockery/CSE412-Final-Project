# The Movie Watchlist System (TMWS)

CSE 412 Group 01: Jesus Chavez Amaya, Jamey Dockery, Noor Aljubury, Peter Forbes

A web app for keeping track of the movies you want to watch, have watched, or have
dropped. You can rate them, leave comments, and see stats about your watching habits.

## Features

- **Accounts**: sign up, log in, edit your profile, change your password, or delete your account.
  Deleting your account also deletes all of your movies.
- **Watchlist**: see all of your movies, grouped by status (planning to watch, watched, dropped),
  and filter them by genre, search them by name, or sort them by name, rating, release year,
  length, or when they were added.
- **Add, edit, and delete movies**: name, poster image URL, release year, length, genre, status,
  rating (1-10), and comments.
- **Stats**: total movies watched, total time watched, most viewed genre, average rating, a
  breakdown by genre, and a leaderboard of every user's stats.

## Tech Stack

| Part     | Technology |
| -------- | ---------- |
| Frontend | React, React Router (declarative mode), Vite, Tailwind CSS, shadcn/ui |
| Backend  | Python, FastAPI, psycopg 3 (raw SQL), bcrypt (password hashing), PyJWT (login tokens) |
| Database | PostgreSQL |

## Project Structure

```
backend/
  main.py           API routes (all of the SQL queries are here)
  db.py             Database connection and settings
  init_db.py        Creates the tables and loads the test data
  requirements.txt  Python dependencies
  .env.example      Template for backend/.env
database/
  schema.sql        Tables, constraints, and the watch_stats view
  seed.sql          Test data
  SCHEMA_CHANGES.md Changes made since Phase 02
frontend/
  src/App.jsx       Routes
  src/pages/        One file per page
  src/components/   Page layout and the shadcn/ui components (components/ui)
  src/lib/          API helper and login state
documents/          Project instructions and reports from earlier phases
old_data/           Phase 02 schema and CSV data
```

## Setup

### Requirements

- Python 3.10 or newer
- Node.js 20.19+ or 22.12+ (includes npm)
- A PostgreSQL database, either on your computer or hosted somewhere else

### 1. Create the database

Create an empty database (any name works; these steps use `tmws`). With `psql`:

```sh
psql -U postgres -c "CREATE DATABASE tmws"
```

You can also create it with pgAdmin, or use a database from a hosting provider.

### 2. Backend

```sh
cd backend
python -m venv .venv

# Activate the virtual environment
source .venv/bin/activate        # macOS / Linux
.venv\Scripts\activate           # Windows

pip install -r requirements.txt
```

Copy `.env.example` to `.env` and fill it in:

```
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/tmws
SECRET_KEY=any-long-random-string
```

Create the tables and load the test data. **This deletes any data already in those tables.**

```sh
python init_db.py
```

Or, using `psql` from the project folder:
`psql -d tmws -f database/schema.sql -f database/seed.sql`.

Start the API server:

```sh
uvicorn main:app --reload
```

The API runs at http://localhost:8000. Interactive API docs are at http://localhost:8000/docs.

### 3. Frontend

In a second terminal:

```sh
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The frontend sends every `/api` request to the backend on
port 8000, so the backend needs to be running too.

## Test Accounts

Every test account uses the password **`password123`**.

| Username   | Name               |
| ---------- | ------------------ |
| `demo`     | Demo User          |
| `jchaveza` | Jesus Chavez Amaya |
| `jdockery` | Jamey Dockery      |
| `naljubur` | Noor Aljubury      |
| `pforbes`  | Peter Forbes       |

## API

Every endpoint except register, login, and genres needs an `Authorization: Bearer <token>`
header. The token comes back from register and login.

| Method | Path                 | Description |
| ------ | -------------------- | ----------- |
| POST   | `/api/register`      | Create an account |
| POST   | `/api/login`         | Log in |
| GET    | `/api/me`            | Get the logged in user |
| PUT    | `/api/me`            | Update your profile or password |
| DELETE | `/api/me`            | Delete your account and its movies |
| GET    | `/api/genres`        | List all genres |
| GET    | `/api/movies`        | List your movies (query options: `status`, `genre_id`, `search`, `sort`) |
| POST   | `/api/movies`        | Add a movie |
| GET    | `/api/movies/{id}`   | Get one movie |
| PUT    | `/api/movies/{id}`   | Update a movie |
| DELETE | `/api/movies/{id}`   | Delete a movie |
| GET    | `/api/stats`         | Your watch stats |
| GET    | `/api/leaderboard`   | Every user's watch stats |
