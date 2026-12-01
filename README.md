# XZ
Minimal browser foundation for a Windows media app. Lampa is a reference, not copied into this repository.

## Run locally
1. Install Node.js 20+.
2. Run `npm install`.
3. Set the TMDB Read Access Token server environment variable `TMDB_READ_ACCESS_TOKEN`.
4. Start API and frontend together: `npm run dev:all`.
5. Open the Vite URL shown in terminal.

PowerShell example:
```powershell
$env:TMDB_READ_ACCESS_TOKEN="your-server-token"
npm run dev:all
```

The browser calls XZ's `/api/tmdb` proxy. The proxy injects the TMDB bearer token server-side; the token is not stored in browser localStorage.

Production: build with `npm run build`, set `NODE_ENV=production` and the server token on the host, then run `npm run api`. Express serves the built frontend and API from one origin.

## Background
- Canvas-based multi-layer background with local demo artwork, crossfade and resize handling.

## Catalog
- TMDB proxy routes for trending films, trending TV and popular movies.
- Server-only API credential. No end-user key setup.
- No mock catalog items.

Upstream reference: https://github.com/yumata/lampa-source