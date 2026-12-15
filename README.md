# Ather Wattan · أثر وطن

**A website about Palestinian heritage.** Visitors explore 16 cities and 9 landmarks, with their history, food, crafts and folk stories. Signed-in users can share their own heritage, which appears after review.

Built with plain PHP, MySQL, CSS and JavaScript, with no framework. The interface is in Arabic (RTL).

## Features

- City pages: history, food, heritage and folk stories
- Landmarks with galleries, and search by name, city or type
- Accounts, heritage sharing with photos, and a status list for each member
- Review page where an admin publishes or rejects contributions
- Responsive WebP images, loaded only when needed

## Getting started

1. Put the project in your PHP server folder (for example `xampp/htdocs`). It needs PHP 8 and MySQL or MariaDB.
2. Create a database named `palestine_heritage`, then import `database/schema.sql` and `database/seed.sql`.
3. Copy `includes/config.example.php` to `includes/config.local.php` and set your database details.
4. Open `http://localhost/<project folder>/`.

To make a registered user an admin:

```sql
UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
```

**Updating an older copy:** run `database/001_login_attempts.sql`, then `database/002_landmarks_and_admin.sql`, instead of step 2.

**After adding images:** run `php tools/optimize-images.php` to create their WebP versions.

## Project structure

```
*.php       pages
includes/   shared layout, database, login and upload code
assets/     stylesheet, script and optimized images
database/   schema, content and updates
tools/      image optimizer, emblem and paper artwork generators
images/ media/   original images
```

## Security

Passwords are hashed, queries are prepared, forms carry CSRF tokens, and uploads are checked by content. Database credentials live in ignored config files.

---

Made by [Shefa Al-Sarraj](https://github.com/shefa-sarraj)
