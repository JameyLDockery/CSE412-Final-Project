\copy Users(username, personalName, email, password) FROM '/home/peteyjoe/Documents/CSE412/project/users.csv' WITH (FORMAT csv, HEADER true, NULL '');

\copy Genres(name, description) FROM '/home/peteyjoe/Documents/CSE412/project/genres.csv' WITH (FORMAT csv, HEADER true, NULL '');

\copy Movies(name, image, releaseYear, length, userRating, status, userComments, genreId, userId) FROM '/home/peteyjoe/Documents/CSE412/project/movies.csv' WITH (FORMAT csv, HEADER true, NULL '');

\copy WatchStats(userId, totalMoviesWatched, totalMinutesWatched, mostViewedGenre) FROM '/home/peteyjoe/Documents/CSE412/project/watchstats.csv' WITH (FORMAT csv, HEADER true, NULL '');