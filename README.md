# Meme Studio Pro

A small static meme editor built from the requirements in the shared Gemini conversation. It runs directly on GitHub Pages: no build step, API key, account, or backend needed.

## What it does

- Starts in English and switches between English, Chinese, and Spanish.
- Includes 28 prompt ideas and randomly picks eight on each open.
- Filters and searches ideas, edits the top and bottom copy, and supports four layouts.
- Exports a PNG and an animated GIF in the browser.
- Loads a four-card weekly Reddit trend pack from `data/trends.json`; selecting a card recreates it in the editor without posting anything.
- Refreshes the trend pack every Friday through GitHub Actions and redeploys Pages when the file changes.

The editor keeps its work in the browser. The weekly trend workflow fetches public top posts from `r/memes`, `r/me_irl`, `r/technology`, and `r/funny`. If Reddit blocks the request, the workflow fails and leaves the last published trend pack in place.

## GitHub Pages

The `Deploy Meme Studio Pro` workflow deploys the repository root to GitHub Pages on every push to `main`. In repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions** once. The scheduled trend workflow needs repository Actions write access to commit `data/trends.json`.

## Run locally

Open `index.html` in a modern browser, or serve this directory with any static file server. Trend data refreshes through `data/trends.json`; the weekly GitHub workflow is optional for local use.
