# YouTube Ranker — Chrome Extension

A Chrome extension that adds a capability YouTube itself is missing — ranking videos. A custom rating UI blends into the native YouTube experience, so you can rate videos right where you watch them. Every rating and preference stays on your local machine: all data is stored privately in your browser and never leaves it.

## Features

- **Video Ratings**: 1–5 star rating per video (0.1 steps) with an optional comment, or mark as "not relevant" to skip — works for single-creator videos as well as videos made by several creators together, where the rating counts for each of them
- **Author Averages**: Average rating shown inline next to each video and in the channel header, with a link to the author overview
- **YouTube Integration**: Ratings appear inline as you browse — home, search, watch (including live), related videos, playlists, channels, and history pages
- **Overview Dashboards**: Lists all rated authors with filtering and review editing, plus a dedicated page for each creator's videos
- **Export & Import**: Download a backup of your data or import one back — merges your newest reviews and reports what changed
- **Local Storage**: All data is stored privately in IndexedDB inside your browser — nothing is ever sent to any server

## Development

```bash
npm ci
npm run dev
npm test
```

Then load the extension in Chrome:

1. Go to `chrome://extensions/`
2. Enable **Developer mode**
3. Click **Load unpacked** and select the `dist` folder, or drag and drop the `dist` folder onto the page

## Production

```bash
npm run build
```

Load the extension using the same steps as in Development (first install only).

## Installation Notes

> **Do not reinstall the extension to apply updates** — reinstalling creates a new extension ID and wipes all IndexedDB data.

Instead, run `npm run dev` or `npm run build`, then click the **refresh icon** on the extension card in `chrome://extensions/`.

## Tech Stack

- **OpenSpec** — the project follows spec-driven development (SDD) on top of the OpenSpec framework
- **Vue 3** with TypeScript and `<script setup>` syntax
- **Vitest** with happy-dom for unit tests against real captured YouTube page fixtures
- **Vite** for bundling and development server
- **CRXJS** for Chrome extension integration
- **IndexedDB** for local data persistence
- **SCSS** for advanced styling
