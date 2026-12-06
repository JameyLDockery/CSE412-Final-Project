CREATE TYPE watch_status AS ENUM ('planning to watch', 'watched', 'dropped');

CREATE TABLE Users(
	userId SERIAL PRIMARY KEY,
	username VARCHAR(30) UNIQUE NOT NULL,
	personalName VARCHAR(50) NOT NULL,
	email VARCHAR(50) UNIQUE NOT NULL,
	password VARCHAR(100) NOT NULL
);

CREATE TABLE Genres(
	genreId SERIAL PRIMARY KEY,
	name VARCHAR(50) UNIQUE NOT NULL,
	description TEXT
);

CREATE TABLE Movies(
	movieId SERIAL PRIMARY KEY,
	name VARCHAR(100) NOT NULL,
	image VARCHAR(255),
	releaseYear INT NOT NULL,
	length INT NOT NULL CHECK (length > 0),
	userRating INT,
	status watch_status NOT NULL,
	userComments TEXT,
	genreId INT NOT NULL REFERENCES Genres(genreId),
	userId INT NOT NULL REFERENCES Users(userId) ON DELETE CASCADE
);

CREATE TABLE WatchStats(
	userId INT PRIMARY KEY REFERENCES Users(userId) ON DELETE CASCADE,
	totalMoviesWatched INT DEFAULT 0,
	totalMinutesWatched INT DEFAULT 0,
	mostViewedGenre VARCHAR(50)
);