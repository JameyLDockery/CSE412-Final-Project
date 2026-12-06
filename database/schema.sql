-- The Movie Watchlist System (TMWS) - database schema
-- Running this file drops and recreates every object, so it also works as a reset.
-- See SCHEMA_CHANGES.md for how this differs from the Phase 02 schema.

DROP VIEW IF EXISTS watch_stats;
DROP TABLE IF EXISTS movies, genres, users;
DROP TYPE IF EXISTS watch_status;

CREATE TYPE watch_status AS ENUM ('planning to watch', 'watched', 'dropped');

CREATE TABLE users (
    user_id       SERIAL PRIMARY KEY,
    username      VARCHAR(30)  UNIQUE NOT NULL,
    personal_name VARCHAR(50)  NOT NULL,
    email         VARCHAR(255) UNIQUE NOT NULL,
    password      VARCHAR(100) NOT NULL -- bcrypt hash, never the plain text password
);

CREATE TABLE genres (
    genre_id    SERIAL PRIMARY KEY,
    name        VARCHAR(50) UNIQUE NOT NULL,
    description TEXT
);

CREATE TABLE movies (
    movie_id      SERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    image         VARCHAR(500), -- URL of a poster image
    release_year  INT NOT NULL CHECK (release_year BETWEEN 1888 AND 2100),
    length        INT NOT NULL CHECK (length > 0), -- minutes
    user_rating   INT CHECK (user_rating BETWEEN 1 AND 10),
    status        watch_status NOT NULL DEFAULT 'planning to watch',
    user_comments TEXT,
    genre_id      INT NOT NULL REFERENCES genres (genre_id),
    user_id       INT NOT NULL REFERENCES users (user_id) ON DELETE CASCADE,
    -- A movie you haven't seen yet can't have a rating
    CONSTRAINT movies_unwatched_not_rated CHECK (status <> 'planning to watch' OR user_rating IS NULL),
    -- The same user can't add the same movie twice
    CONSTRAINT movies_no_duplicates UNIQUE (user_id, name, release_year)
);

-- Watch stats are derived from the movies table, so they are a view instead of
-- a table. This way they are always up to date and can never be out of sync.
CREATE VIEW watch_stats AS
SELECT
    u.user_id,
    COUNT(m.movie_id) FILTER (WHERE m.status = 'watched') AS total_movies_watched,
    COALESCE(SUM(m.length) FILTER (WHERE m.status = 'watched'), 0) AS total_minutes_watched,
    (
        SELECT g.name
        FROM movies wm
        JOIN genres g ON g.genre_id = wm.genre_id
        WHERE wm.user_id = u.user_id AND wm.status = 'watched'
        GROUP BY g.name
        ORDER BY COUNT(*) DESC, g.name
        LIMIT 1
    ) AS most_viewed_genre
FROM users u
LEFT JOIN movies m ON m.user_id = u.user_id
GROUP BY u.user_id;
