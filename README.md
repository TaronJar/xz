# XZ

A clean starting point for a Windows desktop media app based on the Lampa architecture.

This repository is **not a copy of Lampa source**. Upstream is used as a reference while components are integrated deliberately.

## Run in browser

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Current stage

- Minimal browser shell
- Background layer structure inspired by Lampa's `src/interaction/background.js` and `src/sass/components/background.scss`
- Three canvas layers (`one`, `two`, `fade`) with resize support and fade-ready CSS
- No copied upstream modules or assets yet


## Reference

- Upstream source: https://github.com/yumata/lampa-source

The original background module paints poster-derived blurred images and optional bokeh on canvases. This initial foundation keeps its layered canvas structure and transition styling, without pretending the poster/background pipeline is integrated yet.
