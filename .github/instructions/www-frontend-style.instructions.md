---
applyTo: 'src/content-scripts/**,src/pages/**,src/infrastructure/components/**,tests/**'
---

# Frontend style

## DOM element naming

- DOM refs: `el_` + role (`el_card`, `el_video`, `el_injectInto`, `el_title`). Bare `el` is OK for a single Element param — do not rename existing `el` params just to add a role suffix.
- Do not use bare `card`, `link`, `titleEl`, `owner` for DOM refs.
- Non-DOM values (ids, titles, scraped data, JSON/`ytInitialData` nodes) — no `el_` prefix.
