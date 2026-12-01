# XZ

Minimal browser foundation for a Windows media app. Lampa is a reference, not copied into this repository.

## Run

```sh
npm install
npm run dev
```

## Background stage

- Three canvas layers, following Lampa's layered structure
- Local demo SVG image (no external image/network dependency)
- Image loading with stale-request protection
- Cover scaling and heavy Canvas blur
- Dark gradient overlay, subtle procedural bokeh, and vignette
- Two-canvas crossfade (700 ms)
- Resize handling with device-pixel-ratio scaling

The SVG is a temporary test image for the background engine. Later, the background will be driven by poster artwork from the app, like Lampa.

The current screen remains intentionally empty of fake catalog cards. The top header and slide-in sidebar navigation are functional. Menu supports click selection, ArrowUp/ArrowDown, Home/End, Enter/Space through native button behavior, and Escape. Selecting a not-yet-built section shows a simple placeholder message.

## Upstream reference

https://github.com/yumata/lampa-source

Lampa's `src/interaction/background.js` uses blurred poster artwork, color sampling, bokeh overlays, theme-color updates, and canvas transitions. XZ is implementing the underlying visual pipeline independently and gradually.

## First catalog/API stage

- TMDB API v3 connection using the user's own API Read Access Token
- Token stored in local browser storage, not in source files
- Home displays real trending movies, trending TV series, and popular movies
- Poster artwork loaded from TMDB image CDN
- Setup screen handles missing/invalid tokens and network failures
- Settings menu provides a token connection/replacement flow
- No mock catalog items
