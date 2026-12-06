from datetime import datetime, timedelta, timezone
from typing import Annotated, Literal

import bcrypt
import jwt
import psycopg
from fastapi import Depends, FastAPI, HTTPException
from fastapi.responses import JSONResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, EmailStr, Field

from db import SECRET_KEY, get_db

app = FastAPI(title="The Movie Watchlist System API")

# A database connection for the current request. scope="function" makes the
# transaction commit before the response is sent.
DB = Annotated[psycopg.Connection, Depends(get_db, scope="function")]


# ---------------------------------------------------------------------------
# Database constraint errors -> friendly messages
# ---------------------------------------------------------------------------

CONSTRAINT_MESSAGES = {
    "users_username_key": "That username is already taken.",
    "users_email_key": "That email is already in use.",
    "movies_no_duplicates": "This movie is already on your watchlist.",
    "movies_unwatched_not_rated": "You can't rate a movie you haven't watched yet.",
    "movies_genre_id_fkey": "That genre doesn't exist.",
}


@app.exception_handler(psycopg.errors.IntegrityError)
def integrity_error(request, exc):
    message = CONSTRAINT_MESSAGES.get(exc.diag.constraint_name, "Invalid data.")
    return JSONResponse(status_code=400, content={"detail": message})


# ---------------------------------------------------------------------------
# Authentication (bcrypt password hashes + JWT bearer tokens)
# ---------------------------------------------------------------------------

bearer = HTTPBearer()


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def create_token(user_id: int) -> str:
    expires = datetime.now(timezone.utc) + timedelta(days=7)
    return jwt.encode({"sub": str(user_id), "exp": expires}, SECRET_KEY, algorithm="HS256")


def get_user_id(credentials: Annotated[HTTPAuthorizationCredentials, Depends(bearer)]) -> int:
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=["HS256"])
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Please log in again.")
    return int(payload["sub"])


UserId = Annotated[int, Depends(get_user_id)]

USER_COLUMNS = "user_id, username, personal_name, email"


class RegisterIn(BaseModel):
    username: str = Field(min_length=3, max_length=30)
    personal_name: str = Field(min_length=1, max_length=50)
    email: EmailStr
    password: str = Field(min_length=8)


class LoginIn(BaseModel):
    username: str
    password: str


class ProfileIn(BaseModel):
    username: str = Field(min_length=3, max_length=30)
    personal_name: str = Field(min_length=1, max_length=50)
    email: EmailStr
    password: str | None = Field(default=None, min_length=8)  # only set when changing it


@app.post("/api/register")
def register(body: RegisterIn, db: DB):
    user = db.execute(
        f"""INSERT INTO users (username, personal_name, email, password)
            VALUES (%s, %s, %s, %s)
            RETURNING {USER_COLUMNS}""",
        (body.username, body.personal_name, body.email, hash_password(body.password)),
    ).fetchone()
    return {"token": create_token(user["user_id"]), "user": user}


@app.post("/api/login")
def login(body: LoginIn, db: DB):
    user = db.execute(
        f"SELECT {USER_COLUMNS}, password FROM users WHERE username = %s", (body.username,)
    ).fetchone()
    if not user or not bcrypt.checkpw(body.password.encode(), user.pop("password").encode()):
        raise HTTPException(401, "Wrong username or password.")
    return {"token": create_token(user["user_id"]), "user": user}


@app.get("/api/me")
def get_me(user_id: UserId, db: DB):
    user = db.execute(f"SELECT {USER_COLUMNS} FROM users WHERE user_id = %s", (user_id,)).fetchone()
    if not user:
        raise HTTPException(401, "Please log in again.")
    return user


@app.put("/api/me")
def update_me(body: ProfileIn, user_id: UserId, db: DB):
    user = db.execute(
        f"""UPDATE users
            SET username = %s, personal_name = %s, email = %s,
                password = COALESCE(%s, password)
            WHERE user_id = %s
            RETURNING {USER_COLUMNS}""",
        (
            body.username,
            body.personal_name,
            body.email,
            hash_password(body.password) if body.password else None,
            user_id,
        ),
    ).fetchone()
    return user


@app.delete("/api/me")
def delete_me(user_id: UserId, db: DB):
    # ON DELETE CASCADE also removes all of the user's movies
    db.execute("DELETE FROM users WHERE user_id = %s", (user_id,))
    return {"ok": True}


# ---------------------------------------------------------------------------
# Genres
# ---------------------------------------------------------------------------


@app.get("/api/genres")
def list_genres(db: DB):
    return db.execute("SELECT genre_id, name, description FROM genres ORDER BY name").fetchall()


# ---------------------------------------------------------------------------
# Movies (the user's watchlist)
# ---------------------------------------------------------------------------

Status = Literal["planning to watch", "watched", "dropped"]

SORT_OPTIONS = {
    "name": "m.name",
    "rating": "m.user_rating DESC NULLS LAST, m.name",
    "year": "m.release_year DESC, m.name",
    "length": "m.length DESC, m.name",
    "newest": "m.movie_id DESC",
}


class MovieIn(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    image: str | None = Field(default=None, max_length=500)
    release_year: int = Field(ge=1888, le=2100)
    length: int = Field(gt=0)
    user_rating: int | None = Field(default=None, ge=1, le=10)
    status: Status
    user_comments: str | None = None
    genre_id: int


@app.get("/api/movies")
def list_movies(
    user_id: UserId,
    db: DB,
    status: Status | None = None,
    genre_id: int | None = None,
    search: str | None = None,
    sort: Literal["name", "rating", "year", "length", "newest"] = "newest",
):
    where = ["m.user_id = %s"]
    params = [user_id]
    if status:
        where.append("m.status = %s")
        params.append(status)
    if genre_id:
        where.append("m.genre_id = %s")
        params.append(genre_id)
    if search:
        where.append("m.name ILIKE %s")
        params.append(f"%{search}%")

    return db.execute(
        f"""SELECT m.*, g.name AS genre
            FROM movies m
            JOIN genres g ON g.genre_id = m.genre_id
            WHERE {" AND ".join(where)}
            ORDER BY {SORT_OPTIONS[sort]}""",
        params,
    ).fetchall()


@app.get("/api/movies/{movie_id}")
def get_movie(movie_id: int, user_id: UserId, db: DB):
    movie = db.execute(
        """SELECT m.*, g.name AS genre
           FROM movies m
           JOIN genres g ON g.genre_id = m.genre_id
           WHERE m.movie_id = %s AND m.user_id = %s""",
        (movie_id, user_id),
    ).fetchone()
    if not movie:
        raise HTTPException(404, "Movie not found.")
    return movie


@app.post("/api/movies")
def add_movie(body: MovieIn, user_id: UserId, db: DB):
    return db.execute(
        """INSERT INTO movies
               (name, image, release_year, length, user_rating, status, user_comments, genre_id, user_id)
           VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
           RETURNING *""",
        (
            body.name,
            body.image,
            body.release_year,
            body.length,
            body.user_rating,
            body.status,
            body.user_comments,
            body.genre_id,
            user_id,
        ),
    ).fetchone()


@app.put("/api/movies/{movie_id}")
def update_movie(movie_id: int, body: MovieIn, user_id: UserId, db: DB):
    movie = db.execute(
        """UPDATE movies
           SET name = %s, image = %s, release_year = %s, length = %s, user_rating = %s,
               status = %s, user_comments = %s, genre_id = %s
           WHERE movie_id = %s AND user_id = %s
           RETURNING *""",
        (
            body.name,
            body.image,
            body.release_year,
            body.length,
            body.user_rating,
            body.status,
            body.user_comments,
            body.genre_id,
            movie_id,
            user_id,
        ),
    ).fetchone()
    if not movie:
        raise HTTPException(404, "Movie not found.")
    return movie


@app.delete("/api/movies/{movie_id}")
def delete_movie(movie_id: int, user_id: UserId, db: DB):
    movie = db.execute(
        "DELETE FROM movies WHERE movie_id = %s AND user_id = %s RETURNING movie_id",
        (movie_id, user_id),
    ).fetchone()
    if not movie:
        raise HTTPException(404, "Movie not found.")
    return {"ok": True}


# ---------------------------------------------------------------------------
# Watch stats
# ---------------------------------------------------------------------------


@app.get("/api/stats")
def get_stats(user_id: UserId, db: DB):
    summary = db.execute(
        """SELECT s.*,
                  (SELECT ROUND(AVG(user_rating), 1) FROM movies WHERE user_id = s.user_id) AS average_rating
           FROM watch_stats s
           WHERE s.user_id = %s""",
        (user_id,),
    ).fetchone()

    by_status = db.execute(
        "SELECT status, COUNT(*) AS count FROM movies WHERE user_id = %s GROUP BY status",
        (user_id,),
    ).fetchall()

    by_genre = db.execute(
        """SELECT g.name AS genre,
                  COUNT(*) AS movies,
                  COUNT(*) FILTER (WHERE m.status = 'watched') AS watched,
                  COALESCE(SUM(m.length) FILTER (WHERE m.status = 'watched'), 0) AS minutes_watched,
                  ROUND(AVG(m.user_rating), 1) AS average_rating
           FROM movies m
           JOIN genres g ON g.genre_id = m.genre_id
           WHERE m.user_id = %s
           GROUP BY g.name
           ORDER BY movies DESC, g.name""",
        (user_id,),
    ).fetchall()

    return {
        "summary": summary,
        "by_status": {row["status"]: row["count"] for row in by_status},
        "by_genre": by_genre,
    }


@app.get("/api/leaderboard")
def leaderboard(user_id: UserId, db: DB):
    return db.execute(
        """SELECT u.username, u.personal_name,
                  s.total_movies_watched, s.total_minutes_watched, s.most_viewed_genre
           FROM users u
           JOIN watch_stats s ON s.user_id = u.user_id
           ORDER BY s.total_minutes_watched DESC, u.username"""
    ).fetchall()
