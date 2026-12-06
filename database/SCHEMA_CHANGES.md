# Schema Changes Since Phase 02

This file lists every change made to the Phase 02 schema (`old_data/schema.sql`)
for the final application (`database/schema.sql`), and why.

## 1. Column and table names are now `snake_case`

PostgreSQL lowercases names that aren't in quotes, so `personalName` was really
stored as `personalname`, and `releaseYear` as `releaseyear`. Those names are hard
to read in query results and in the application code, so every name is now
`snake_case`.

| Phase 02                         | Now                     |
| -------------------------------- | ----------------------- |
| `Users`, `Genres`, `Movies`      | `users`, `genres`, `movies` |
| `userId`                         | `user_id`               |
| `personalName`                   | `personal_name`         |
| `genreId`                        | `genre_id`              |
| `movieId`                        | `movie_id`              |
| `releaseYear`                    | `release_year`          |
| `userRating`                     | `user_rating`           |
| `userComments`                   | `user_comments`         |
| `WatchStats` (table)             | `watch_stats` (view, see below) |
| `totalMoviesWatched`             | `total_movies_watched`  |
| `totalMinutesWatched`            | `total_minutes_watched` |
| `mostViewedGenre`                | `most_viewed_genre`     |

## 2. `WatchStats` is now a view instead of a table

All of the watch stats can be calculated from the `movies` table. Storing them
in a separate table meant they had to be updated by hand every time a movie
changed. In Phase 02 we did this with a second `UPDATE` (`totalMoviesWatched + 1`,
`totalMinutesWatched + 169`). It was easy for the stats to get out of sync. For
example, deleting a watched movie or changing it back to "planning to watch"
never lowered the totals.

`watch_stats` is now a view with the same columns. It calculates the stats from
`movies` whenever it's queried, so they're always correct and there's no
update anomaly. Each user still has exactly one row, and queries like
`SELECT * FROM watch_stats` work the same way they did with the table.

- `total_movies_watched`: the number of the user's movies with status `watched`
- `total_minutes_watched`: the total `length` of those movies
- `most_viewed_genre`: the genre with the most watched movies (ties are broken
  alphabetically, and it's `NULL` if nothing has been watched yet)

## 3. New constraints on `movies`

| Constraint | Why |
| ---------- | --- |
| `user_rating BETWEEN 1 AND 10` | Ratings use a 1-10 scale, and nothing stopped values like `-5` or `100` before. |
| `release_year BETWEEN 1888 AND 2100` | Catches typos. 1888 is the year of the oldest surviving film. |
| `movies_unwatched_not_rated`: a movie with status `planning to watch` must have a `NULL` rating | You can't rate a movie you haven't seen. Dropped movies can still be rated. |
| `movies_no_duplicates`: `UNIQUE (user_id, name, release_year)` | Stops a user from adding the same movie to their list twice. The release year is included so that remakes with the same name can both be added. |
| `status` defaults to `'planning to watch'` | The most common status for a newly added movie. |

## 4. Column size changes

- `users.email`: `VARCHAR(50)` became `VARCHAR(255)` because 50 characters is too short for some real email addresses.
- `movies.image`: `VARCHAR(255)` became `VARCHAR(500)`, and the column now holds the full URL of a poster image
  (for example `https://upload.wikimedia.org/...`) instead of a file name like `interstellar.jpg`. The
  app never had a place to store image files, so the file names couldn't be displayed.

## 5. Test data

- The Phase 02 CSV files and `\copy` script (which used absolute file paths on one
  person's computer) are replaced by `database/seed.sql`, which works on any machine.
- The Phase 02 password values were placeholder strings, not valid bcrypt hashes,
  so nobody could log in with them. Each seeded account now has a real bcrypt hash
  of the password **`password123`**.
- Added a `demo` user, 6 more genres (Comedy, Romance, Thriller, Mystery, Fantasy,
  Documentary), and 27 more movies, for 37 movies in total.
  The 10 original Phase 02 movies are still included.
- Every movie now has a real poster image URL (posters hosted by Wikipedia).
