-- جداول أثر وطن على PostgreSQL (Render + Aiven أو Neon). بيتشغّل من tools/to-postgres.php
CREATE TABLE IF NOT EXISTS cities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    region VARCHAR(100),
    cover_image VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    video_link VARCHAR(255),
    video_title VARCHAR(255)
);
CREATE TABLE IF NOT EXISTS city_food (
    id SERIAL PRIMARY KEY,
    city_id INT NOT NULL REFERENCES cities (id) ON DELETE CASCADE,
    dish_name VARCHAR(150) NOT NULL,
    page_description TEXT,
    image VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    page_title VARCHAR(255),
    dish_description VARCHAR(255)
);
CREATE INDEX IF NOT EXISTS city_food_city ON city_food (city_id);
CREATE TABLE IF NOT EXISTS city_heritage (
    id SERIAL PRIMARY KEY,
    city_id INT NOT NULL REFERENCES cities (id) ON DELETE CASCADE,
    heritage_title VARCHAR(100),
    page_title VARCHAR(200) NOT NULL,
    page_description TEXT,
    image VARCHAR(255),
    heritage_description VARCHAR(255)
);
CREATE INDEX IF NOT EXISTS city_heritage_city ON city_heritage (city_id);
CREATE TABLE IF NOT EXISTS city_info (
    id SERIAL PRIMARY KEY,
    city_id INT NOT NULL UNIQUE REFERENCES cities (id) ON DELETE CASCADE,
    brief_history TEXT
);
CREATE TABLE IF NOT EXISTS city_stories (
    id SERIAL PRIMARY KEY,
    city_id INT NOT NULL REFERENCES cities (id) ON DELETE CASCADE,
    story_title VARCHAR(200) NOT NULL,
    story_text TEXT NOT NULL,
    image VARCHAR(255)
);
CREATE INDEX IF NOT EXISTS city_stories_city ON city_stories (city_id);
CREATE TABLE IF NOT EXISTS landmarks (
    id SERIAL PRIMARY KEY,
    slug VARCHAR(60) NOT NULL UNIQUE,
    city_id INT REFERENCES cities (id) ON DELETE SET NULL,
    place VARCHAR(100) NOT NULL,
    name VARCHAR(150) NOT NULL,
    kind VARCHAR(20) NOT NULL CHECK (kind IN ('مسجد','كنيسة','بلدة قديمة','موقع أثري','قلعة')),
    summary VARCHAR(500) NOT NULL,
    body TEXT NOT NULL, -- كل سطر فقرة، ## لعنوان، - لعنصر قائمة
    model_image VARCHAR(255),
    video_link VARCHAR(255)
);
CREATE INDEX IF NOT EXISTS landmarks_city ON landmarks (city_id);
CREATE TABLE IF NOT EXISTS landmark_images (
    id SERIAL PRIMARY KEY,
    landmark_id INT NOT NULL REFERENCES landmarks (id) ON DELETE CASCADE,
    path VARCHAR(255) NOT NULL,
    alt VARCHAR(255) NOT NULL,
    sort_order INT NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS landmark_images_landmark ON landmark_images (landmark_id);
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(10) NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin'))
);
CREATE TABLE IF NOT EXISTS user_contributions (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    city_id INT NOT NULL REFERENCES cities (id) ON DELETE CASCADE,
    content_type VARCHAR(100) NOT NULL,
    title VARCHAR(255),
    content TEXT,
    image VARCHAR(255),
    status VARCHAR(10) DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP,
    review_note VARCHAR(255)
);
CREATE INDEX IF NOT EXISTS user_contributions_user ON user_contributions (user_id);
CREATE INDEX IF NOT EXISTS user_contributions_city ON user_contributions (city_id);
CREATE TABLE IF NOT EXISTS login_attempts (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    ip VARCHAR(45) NOT NULL,
    attempted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS login_attempts_email_time ON login_attempts (email, attempted_at);
