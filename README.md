# XZ

A local-first browser foundation for a Windows media app. Lampa is a reference for UX and implementation ideas, not copied wholesale.

## Run locally

1. Install Node.js 20+.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open the local URL Vite prints in the terminal.

No XZ server, proxy deployment, or user-entered API token is needed for the current catalog stage.

## Catalog

- TMDB requests are made directly from the browser using the public TMDB v3 API key used in Lampa's source.
- Trending films, trending series, popular movies, and detail screens.
- No mock catalog cards.

The key is a public client-side API key and is visible in the application source; it is not a private server credential. If TMDB changes CORS access or key policies, we can later add our own proxy without rebuilding the UI.

## Background

- Canvas-based layered background with local demo artwork, crossfade, resize and DPR handling.

## Reference

https://github.com/yumata/lampa-source
