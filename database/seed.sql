-- Test data for TMWS. Run after schema.sql.
-- Every test account uses the password: password123

INSERT INTO users (username, personal_name, email, password) VALUES
    ('jchaveza', 'Jesus Chavez Amaya', 'jchaveza@asu.edu', '$2b$12$N.s/jiQ/6SsKxHSSlQ2pk.2ugpM7bpusU3IozuwK4DplUOZh4g6Yq'),
    ('jdockery', 'Jamey Dockery',      'jdockery@asu.edu', '$2b$12$SBymOSHs4nyTcn0mZJ29ROW5fr7..3gC2JyW7E3dBqZkOz9xyMP2a'),
    ('naljubur', 'Noor Aljubury',      'naljubur@asu.edu', '$2b$12$z0LQ6OvvTxHGY2MLAgaEIeTpmNVrXXs9xpEF8NGD1RAbew/tA/4.m'),
    ('pforbes',  'Peter Forbes',       'pforbes@asu.edu',  '$2b$12$i2qVUVC9.3jddg6nvHiSc.t3SvqYKAnv/tLkXL8enaOddEErv2a.S'),
    ('demo',     'Demo User',          'demo@example.com', '$2b$12$CL4de1MraLUsJW.e3aqejeBelFeLu9B2OuTfmEHBVjNo11iPr/RWu');

INSERT INTO genres (name, description) VALUES
    ('Sci-Fi',      'Science fiction films exploring futuristic concepts and space.'),
    ('Action',      'High-energy films featuring physical stunts and battles.'),
    ('Horror',      'Films designed to frighten and invoke suspense.'),
    ('Drama',       'Character-driven stories focusing on realistic emotional themes.'),
    ('Animation',   'Films produced using animated visual techniques.'),
    ('Comedy',      'Light-hearted films made to amuse and entertain.'),
    ('Romance',     'Stories centered on love and relationships.'),
    ('Thriller',    'Tense, suspenseful films that keep you on the edge of your seat.'),
    ('Mystery',     'Films built around solving a crime or puzzle.'),
    ('Fantasy',     'Films set in imaginary worlds, often with magic or mythical creatures.'),
    ('Documentary', 'Non-fiction films about real people and events.');

-- Movies are matched to their owner and genre by name so the IDs don't have to be hard-coded.
INSERT INTO movies (name, image, release_year, length, user_rating, status, user_comments, genre_id, user_id)
SELECT v.name, v.image, v.release_year, v.length, v.user_rating, v.status::watch_status, v.user_comments, g.genre_id, u.user_id
FROM (VALUES
    -- jchaveza
    ('jchaveza', 'Interstellar', 'https://upload.wikimedia.org/wikipedia/en/b/bc/Interstellar_film_poster.jpg', 2014, 169, 10, 'watched', 'Incredible soundtrack and visuals.', 'Sci-Fi'),
    ('jchaveza', 'Dune: Part Two', 'https://upload.wikimedia.org/wikipedia/en/5/52/Dune_Part_Two_poster.jpeg', 2024, 166, 9, 'watched', 'Best theater experience of the year.', 'Sci-Fi'),
    ('jchaveza', 'The Dark Knight', 'https://upload.wikimedia.org/wikipedia/en/1/1c/The_Dark_Knight_%282008_film%29.jpg', 2008, 152, 10, 'watched', 'Heath Ledger was phenomenal.', 'Action'),
    ('jchaveza', 'Blade Runner 2049', 'https://upload.wikimedia.org/wikipedia/en/9/9b/Blade_Runner_2049_poster.png', 2017, 164, NULL, 'planning to watch', 'Saving this for the weekend.', 'Sci-Fi'),
    ('jchaveza', 'Mad Max: Fury Road', 'https://upload.wikimedia.org/wikipedia/en/6/6e/Mad_Max_Fury_Road.jpg', 2015, 120, 9, 'watched', 'Non-stop chaos in the best way.', 'Action'),
    ('jchaveza', 'Arrival', 'https://upload.wikimedia.org/wikipedia/en/d/df/Arrival%2C_Movie_Poster.jpg', 2016, 116, 8, 'watched', 'Slow burn with a great twist.', 'Sci-Fi'),
    ('jchaveza', 'The Matrix', 'https://upload.wikimedia.org/wikipedia/en/d/db/The_Matrix.png', 1999, 136, 10, 'watched', 'Still holds up.', 'Sci-Fi'),
    ('jchaveza', 'Tenet', 'https://upload.wikimedia.org/wikipedia/en/1/14/Tenet_movie_poster.jpg', 2020, 150, 5, 'dropped', 'Could not follow the plot at all.', 'Action'),
    ('jchaveza', 'Inception', 'https://upload.wikimedia.org/wikipedia/en/2/2e/Inception_%282010%29_theatrical_poster.jpg', 2010, 148, NULL, 'planning to watch', NULL, 'Sci-Fi'),
    -- jdockery
    ('jdockery', 'Hereditary', 'https://upload.wikimedia.org/wikipedia/en/d/d9/Hereditary.png', 2018, 127, 9, 'watched', 'Genuinely terrifying ending.', 'Horror'),
    ('jdockery', 'Get Out', 'https://upload.wikimedia.org/wikipedia/en/a/a3/Get_Out_poster.png', 2017, 104, 9, 'watched', 'Brilliant psychological thriller.', 'Horror'),
    ('jdockery', 'Morbius', 'https://upload.wikimedia.org/wikipedia/en/2/2f/Morbius_%28film%29_poster.jpg', 2022, 104, 2, 'dropped', 'Stopped watching halfway through.', 'Action'),
    ('jdockery', 'The Shining', 'https://upload.wikimedia.org/wikipedia/en/1/1d/The_Shining_%281980%29_U.K._release_poster_-_The_tide_of_terror_that_swept_America_IS_HERE.jpg', 1980, 146, 10, 'watched', 'A classic for a reason.', 'Horror'),
    ('jdockery', 'A Quiet Place', 'https://upload.wikimedia.org/wikipedia/en/a/a0/A_Quiet_Place_film_poster.png', 2018, 90, 8, 'watched', 'The whole theater was silent.', 'Horror'),
    ('jdockery', 'Midsommar', 'https://upload.wikimedia.org/wikipedia/en/4/47/Midsommar_%282019_film_poster%29.png', 2019, 148, NULL, 'planning to watch', 'Heard it is disturbing.', 'Horror'),
    ('jdockery', 'Knives Out', 'https://upload.wikimedia.org/wikipedia/en/1/1f/Knives_Out_poster.jpeg', 2019, 130, 8, 'watched', 'Fun whodunit.', 'Mystery'),
    ('jdockery', 'Nope', 'https://upload.wikimedia.org/wikipedia/en/e/e6/Nope_%28film%29_poster.jpg', 2022, 130, NULL, 'planning to watch', NULL, 'Horror'),
    -- naljubur
    ('naljubur', 'Spider-Man: Across the Spider-Verse', 'https://upload.wikimedia.org/wikipedia/en/b/b4/Spider-Man-_Across_the_Spider-Verse_poster.jpg', 2023, 140, 10, 'watched', 'Every frame is a work of art.', 'Animation'),
    ('naljubur', 'Oppenheimer', 'https://upload.wikimedia.org/wikipedia/en/4/4a/Oppenheimer_%28film%29.jpg', 2023, 180, NULL, 'planning to watch', 'Need a free 3-hour block for this.', 'Drama'),
    ('naljubur', 'Spirited Away', 'https://upload.wikimedia.org/wikipedia/en/d/db/Spirited_Away_Japanese_poster.png', 2001, 125, 10, 'watched', 'My all-time favorite.', 'Animation'),
    ('naljubur', 'Coco', 'https://upload.wikimedia.org/wikipedia/en/9/98/Coco_%282017_film%29_poster.jpg', 2017, 105, 9, 'watched', 'Cried at the end.', 'Animation'),
    ('naljubur', 'La La Land', 'https://upload.wikimedia.org/wikipedia/en/a/ab/La_La_Land_%28film%29.png', 2016, 128, 8, 'watched', 'Great music.', 'Romance'),
    ('naljubur', 'Barbie', 'https://upload.wikimedia.org/wikipedia/en/0/0b/Barbie_2023_poster.jpg', 2023, 114, 7, 'watched', 'Funnier than expected.', 'Comedy'),
    ('naljubur', 'Inside Out 2', 'https://upload.wikimedia.org/wikipedia/en/f/f7/Inside_Out_2_poster.jpg', 2024, 96, NULL, 'planning to watch', NULL, 'Animation'),
    ('naljubur', 'The Lord of the Rings: The Fellowship of the Ring', 'https://upload.wikimedia.org/wikipedia/en/f/fb/Lord_Rings_Fellowship_Ring.jpg', 2001, 178, 6, 'dropped', 'Too long for a weeknight, will try again.', 'Fantasy'),
    -- pforbes
    ('pforbes', 'Whiplash', 'https://upload.wikimedia.org/wikipedia/en/0/01/Whiplash_poster.jpg', 2014, 106, 10, 'watched', 'Intense from start to finish.', 'Drama'),
    ('pforbes', 'Parasite', 'https://upload.wikimedia.org/wikipedia/en/5/53/Parasite_%282019_film%29.png', 2019, 132, 10, 'watched', 'Did not see that coming.', 'Thriller'),
    ('pforbes', 'The Godfather', 'https://upload.wikimedia.org/wikipedia/en/1/1c/Godfather_ver1.jpg', 1972, 175, 9, 'watched', 'Long but worth it.', 'Drama'),
    ('pforbes', 'Everything Everywhere All at Once', 'https://upload.wikimedia.org/wikipedia/en/1/1e/Everything_Everywhere_All_at_Once.jpg', 2022, 139, 9, 'watched', 'Wild ride.', 'Sci-Fi'),
    ('pforbes', 'The Grand Budapest Hotel', 'https://upload.wikimedia.org/wikipedia/en/1/1c/The_Grand_Budapest_Hotel.png', 2014, 99, 8, 'watched', 'Beautiful sets.', 'Comedy'),
    ('pforbes', 'Gone Girl', 'https://upload.wikimedia.org/wikipedia/en/0/05/Gone_Girl_Poster.jpg', 2014, 149, NULL, 'planning to watch', NULL, 'Thriller'),
    ('pforbes', 'Free Solo', 'https://upload.wikimedia.org/wikipedia/en/9/9c/Free_Solo.png', 2018, 100, 8, 'watched', 'Hands were sweating the whole time.', 'Documentary'),
    ('pforbes', 'The Social Network', 'https://upload.wikimedia.org/wikipedia/en/8/8c/The_Social_Network_film_poster.png', 2010, 120, NULL, 'planning to watch', NULL, 'Drama'),
    -- demo
    ('demo', 'Toy Story', 'https://upload.wikimedia.org/wikipedia/en/1/13/Toy_Story.jpg', 1995, 81, 9, 'watched', 'A childhood classic.', 'Animation'),
    ('demo', 'Jurassic Park', 'https://upload.wikimedia.org/wikipedia/en/e/e7/Jurassic_Park_poster.jpg', 1993, 127, 8, 'watched', NULL, 'Sci-Fi'),
    ('demo', 'Top Gun: Maverick', 'https://upload.wikimedia.org/wikipedia/en/1/13/Top_Gun_Maverick_Poster.jpg', 2022, 130, NULL, 'planning to watch', NULL, 'Action'),
    ('demo', 'The Notebook', 'https://upload.wikimedia.org/wikipedia/en/8/86/Posternotebook.jpg', 2004, 123, 4, 'dropped', 'Not for me.', 'Romance')
) AS v (username, name, image, release_year, length, user_rating, status, user_comments, genre)
JOIN users u ON u.username = v.username
JOIN genres g ON g.name = v.genre
ORDER BY u.user_id, v.name;
