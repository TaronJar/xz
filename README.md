# XZ

Minimal browser foundation for a Windows media app. Lampa is a reference, not copied into this repository.

## Run

```sh
npm install
npm run dev
```

## Background stage

The current background engine includes:
- Three canvas layers, following Lampa's layered structure
- Image loading with stale-request protection
- `cover` scaling to fill the viewport
- Canvas blur and dark gradient overlay
- Double-buffered layer crossfade
- Resize handling with device-pixel-ratio scaling

The demo image is remotely hosted (Unsplash). The image itself is not bundled.

## Upstream reference

https://github.com/yumata/lampa-source

Lampa's background module (`src/interaction/background.js`) uses blurred poster artwork, color sampling, bokeh overlays, theme-color updates, and canvas transitions. XZ is starting with the core image/blur/overlay pipeline only.