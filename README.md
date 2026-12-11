# Portfolio

A one-page, server-rendered portfolio for Trung Hieu (Elliot) Nguyen, built with Next.js 14.
The latest posts come from the blog RSS feed at https://blog.hieunt.me/rss.xml and refresh hourly.
If the feed is unreachable, the Writing section shows only a link to the blog.

## Content

The experience timeline, awards, certifications, and contact details come from the portfolio's Firebase Realtime Database.
The server revalidates those collections hourly. When a collection is unavailable, the page omits its records.
Set `FIREBASE_DATABASEURL` to use a different database. The earlier `NEXT_PUBLIC_FIREBASE_DATABASEURL` and `REACT_APP_FIREBASE_DATABASEURL` settings are also accepted.
RSS parsing lives in `src/lib/posts.ts`.

## Commands

- `npm run dev` starts the dev server.
- `npm run build` builds the standalone production bundle.
- `npm run start` serves the build.
- `npm run lint` runs ESLint.
- `npm test` runs the RSS parser tests.
