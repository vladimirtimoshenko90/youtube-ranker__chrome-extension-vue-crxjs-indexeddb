import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export type Surface =
	| 'home'
	| 'search'
	| 'watch-main'
	| 'watch-sidebar'
	| 'watch-playlist'
	| 'playlist'
	| 'channel-videos'
	| 'channel-featured'
	| 'channel-search'
	| 'history';

/** Default scenario stem shared across surfaces (`<stem>.html`). */
export const DEFAULT_SCENARIO = 'happy-path';

const FIXTURES_DIR = dirname(fileURLToPath(import.meta.url));

/** Neutral watch id used by watch-main / watch-sidebar location defaults. */
const DEFAULT_WATCH_VIDEO_ID = '--7Nufi5d9s';

/**
 * Location defaults live in the loader — fixture trees do not store URL files.
 * Override via `loadFixture(surface, scenario, { url })` when a rare case needs it.
 */
export const SURFACE_URLS: Record<Surface, string> = {
	home: 'https://www.youtube.com/',
	search: 'https://www.youtube.com/results?search_query=animal+planet',
	'watch-main': `https://www.youtube.com/watch?v=${DEFAULT_WATCH_VIDEO_ID}`,
	'watch-sidebar': `https://www.youtube.com/watch?v=${DEFAULT_WATCH_VIDEO_ID}`,
	'watch-playlist': `https://www.youtube.com/watch?v=${DEFAULT_WATCH_VIDEO_ID}&list=PLanimalplanet01`,
	playlist: 'https://www.youtube.com/playlist?list=PLanimalplanet01',
	'channel-videos': 'https://www.youtube.com/@animalplanet',
	'channel-featured': 'https://www.youtube.com/@animalplanet',
	'channel-search': 'https://www.youtube.com/@animalplanet/search?query=lions',
	history: 'https://www.youtube.com/feed/history'
};

/** Distinctive marker each happy-path fixture must expose after load. */
export const SURFACE_MARKERS: Record<Surface, string> = {
	home: 'yt-lockup-view-model .ytLockupMetadataViewModelMetadata a',
	search: 'ytd-video-renderer a#video-title',
	'watch-main': '#primary-inner #title h1',
	'watch-sidebar': 'yt-lockup-view-model yt-thumbnail-view-model',
	'watch-playlist': 'ytd-playlist-panel-video-renderer ytd-thumbnail',
	playlist: 'yt-lockup-view-model a.ytLockupMetadataViewModelTitle',
	'channel-videos': 'yt-lockup-view-model a.ytLockupViewModelContentImage',
	'channel-featured': 'ytd-channel-video-player-renderer #metadata-container',
	'channel-search': 'ytd-video-renderer a#video-title',
	history: 'yt-lockup-view-model a.ytLockupMetadataViewModelTitle'
};

export function fixturePath(surface: Surface, scenario = DEFAULT_SCENARIO): string {
	return join(FIXTURES_DIR, surface, `${scenario}.html`);
}

export type LoadFixtureOptions = {
	url?: string;
};

/** Fixtures may be full HTML documents for browser preview; tests only need `<body>` contents. */
function bodyHtmlFromFixture(raw: string): string {
	const match = raw.match(/<body[^>]*>([\s\S]*)<\/body>/i);
	return match ? match[1] : raw;
}

/**
 * Load `_fixtures/<surface>/<scenario>.html` into `document.body`.
 * Happy-path fixtures are DOM-only for authors (`/@…` links).
 * Channel single-author fixtures may fall back to header display name + `@handle`
 * text after a card `/@…` miss; channel happy-path still uses the card byline.
 * Watch-main `multi-author`, channel-videos `multi-author` /
 * `multi-author-missing-ytinitialdata`, home `multi-author`, and search
 * `multi-author` may also carry script `ytInitialData` when the surface needs
 * JSON (happy-path stays DOM-only). Watch-main `multi-author-spa-nav` keeps the
 * real snapshot video id (`v=sTz4BIb2pDY`), so its tests pass a `url` override.
 * Human preview: each HTML links `_fixtures/human-preview.css` (ignored by this loader).
 */
export function loadFixture(surface: Surface, scenario = DEFAULT_SCENARIO, options: LoadFixtureOptions = {}): void {
	window.location.href = options.url ?? SURFACE_URLS[surface];
	document.body.innerHTML = bodyHtmlFromFixture(readFileSync(fixturePath(surface, scenario), 'utf8'));
}
