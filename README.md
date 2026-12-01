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

The current screen is still intentionally minimal: a fixed top header with an XZ wordmark, menu glyph, and title. No fake media cards or nonfunctional menu buttons.

## Upstream reference

https://github.com/yumata/lampa-source

Lampa's `src/interaction/background.js` uses blurred poster artwork, color sampling, bokeh overlays, theme-color updates, and canvas transitions. XZ is implementing the underlying visual pipeline independently and gradually.
