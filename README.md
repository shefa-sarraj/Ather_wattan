<p align="center">
  <a href="https://ather-wattan.vercel.app"><img src="./docs/readme/banner.svg" width="100%" alt="Ather Wattan: Palestinian heritage, displayed like a museum. Screenshots of the home page on a laptop and of the Dome of the Rock page on a phone." /></a>
</p>

<p align="center">
  <a href="https://ather-wattan.vercel.app"><img src="https://img.shields.io/badge/Visit%20the%20site-Live%20demo-1B2A4A?style=for-the-badge&labelColor=681228" alt="Visit the live site" /></a>
  <a href="https://github.com/shefa-sarraj/Ather_wattan/actions/workflows/tests.yml"><img src="https://img.shields.io/github/actions/workflow/status/shefa-sarraj/Ather_wattan/tests.yml?branch=main&style=for-the-badge&label=Tests&labelColor=681228&color=1B2A4A" alt="Tests" /></a>
</p>

<p align="center">
  <img src="./docs/readme/about.svg" width="100%" alt="About: Ather Wattan walks visitors through Palestinian heritage as if they were in a museum: 16 cities, 9 landmarks on an old map, and a wall of shared heritage. Stack: Next.js 16, React 19, TypeScript, Tailwind CSS 4, PostgreSQL, Vercel, Aiven, Playwright." />
</p>

<p align="center">
  <img src="./docs/readme/tour.svg" width="100%" alt="The tour" />
</p>

<p align="center">
  <a href="https://ather-wattan.vercel.app"><img src="./docs/readme/page-01.svg" width="100%" alt="Page 01, The entrance: a burgundy hero opens the visit, then doors lead to cities, landmarks and stories." /></a>
</p>
<p align="center">
  <a href="https://ather-wattan.vercel.app/cities"><img src="./docs/readme/page-02.svg" width="100%" alt="Page 02, The city gate: pick a key from the wooden board and the stone gate opens onto the city." /></a>
</p>
<p align="center">
  <a href="https://ather-wattan.vercel.app/cities/1"><img src="./docs/readme/page-03.svg" width="100%" alt="Page 03, The city book: every city is an old book whose leather tabs open its story, food, heritage and tales." /></a>
</p>
<p align="center">
  <a href="https://ather-wattan.vercel.app/landmarks"><img src="./docs/readme/page-04.svg" width="100%" alt="Page 04, The old map: landmarks stand as models on an aged map of Palestine." /></a>
</p>
<p align="center">
  <a href="https://ather-wattan.vercel.app/landmarks/dome-of-the-rock"><img src="./docs/readme/page-05.svg" width="100%" alt="Page 05, The scroll: each landmark unrolls as a manuscript with its model, its story and its photos." /></a>
</p>
<p align="center">
  <a href="https://ather-wattan.vercel.app/login"><img src="./docs/readme/page-06.svg" width="100%" alt="Page 06, The door: the door stays shut until sign-in works, then the key turns and it lets you in." /></a>
</p>

<p align="center">
  <img src="./docs/readme/gate.gif" width="100%" alt="Signing in: the wooden door stays shut until the email and password are right, then it swings open and leads to the home page." />
</p>
<p align="center"><sub>The door opens only when sign-in succeeds.</sub></p>

## What I built

- **A museum, not a template.** Every page is an old object you use: a key board and a stone gate for cities, a leather book for each city, an aged map for landmarks, a scroll for each one, a wooden door for sign-in. All drawn with CSS and SVG, with no UI kit.
- **Arabic first.** Right to left and mobile first, with one type scale from phone to laptop.
- **Accessible.** Lighthouse gives 100 for accessibility, best practices and SEO, and every push checks 10 pages against WCAG 2.2 AA with axe, plus keyboard use.
- **Moved from PHP to Next.js without losing anything.** Old accounts still sign in (same bcrypt hashes) and old links such as `about.php?id=1` still land on the right page.
- **Server first.** Pages are rendered on the server; only the animations run in the browser.
- **Reviewed contributions.** Visitors share their own heritage, an admin publishes it, and large photos are shrunk in the browser before upload.
- **Tested on every push.** 66 checks in Chrome on a laptop and a phone, including a full visit from sign-up to an approved share.

## Run it locally

It needs Node.js 22 or newer and PostgreSQL.

1. Create a database, then load the tables and the content (cities and landmarks, no accounts):

   ```sh
   psql -d athar_wattan -f database/postgres.sql -f database/content.sql
   ```

2. Copy `.env.example` to `.env.local` and fill in `DATABASE_URL` and `SESSION_SECRET`.
3. `npm install`, then `npm run dev` and open `http://localhost:3000`.

To make a registered user an admin, who can publish or reject shared heritage:

```sql
UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
```

`npm test` builds the site and checks every page in Chrome on a laptop and a phone, including accessibility and a full visit from sign-up to an approved share. It runs only against a local database. GitHub runs the same tests on every push (`.github/workflows/tests.yml`).

## Deploy

The site runs on Vercel. Give the project `DATABASE_URL` and connect a Vercel Blob store, which adds `BLOB_READ_WRITE_TOKEN` for shared photos. `SESSION_SECRET` is optional: without it the sign-in key is derived from `DATABASE_URL`. Old PHP links such as `about.php?id=1` redirect to the new pages.

The earlier PHP version of the site is kept in the `php` branch.

## Project structure

```
app/             pages (Next.js App Router)
components/      the pieces of each page, each with its own styles
lib/             database, accounts, sessions, uploads and text helpers
proxy.ts         old link redirects and the sign-in check for sharing
public/          images, models and textures
database/        PostgreSQL tables and content
e2e/             automatic tests
.github/         the tests GitHub runs on every push
docs/readme/     the cards on this page
```

## Security

Passwords are hashed with bcrypt, queries are parameterized, the session is a signed httpOnly cookie, sign-in attempts are limited, admin rights are checked against the database on every request, and uploads are checked by their content. Secrets stay in the host's environment.

---

<p align="center">
  Made by <a href="https://github.com/shefa-sarraj">Shefa Al-Sarraj</a>
</p>
