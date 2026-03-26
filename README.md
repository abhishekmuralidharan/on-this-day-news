# On This Day News (Top 3)

This is a small cloud-hosted Next.js website that shows the **top 3 news stories** from the **same month/day one month ago**.

It fetches results from **NewsAPI** and sorts by `popularity`.

## What it shows
- Header: "Top 3 news stories from {MONTH DAY, ONE MONTH AGO}"
- Up to 3 articles for that date, each with:
  - source + published time (when available)
  - title (link to the original article)
  - description (when available)
- Exactly one of the three picks is chosen from the political query (most popular globally); the other two are chosen from the non-political query.

## Required: NewsAPI key
You must set `NEWSAPI_API_KEY` in your cloud host environment variables.

Example:
`NEWSAPI_API_KEY=xxxxxx`

## Deploy to Vercel (recommended)
1. Create a Git repo for this folder (Vercel deploys from Git).
2. Go to [Vercel](https://vercel.com/) -> **Add New** -> **Project**.
3. Import the repo.
4. In **Environment Variables**, add:
   - `NEWSAPI_API_KEY` = your key
5. Deploy.

The app runs server-side, so the API key is never exposed to the browser.

## Tuning results (optional)
- `NEWSAPI_LANGUAGE` (default: `en`)
- `NEWSAPI_Q` (optional)
  - Used to fetch the 2 non-political stories.
  - Defaults to a negative-keyword heuristic (so the page still keeps exactly one political story).
- `NEWSAPI_POLITICS_Q` (optional)
  - Used to fetch the single political story (sorted by popularity).
  - Defaults to a broad “politics/election/government” style query.

## Local development
You’ll need Node.js installed locally to run Next.js.

1. `npm install`
2. `npm run dev`
3. Open `http://localhost:3000`

## Files of interest
- `app/page.tsx`: computes “same date one month ago” and renders the page
- `lib/date.ts`: date handling (clamps the day when the target month is shorter)
- `lib/news.ts`: NewsAPI fetch + parsing

