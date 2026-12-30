/** Watch-main path shapes: exactly `/watch` or exactly `/live/<video-id>` (one ID segment). */
const LIVE_PATH_ID_PATTERN = /^\/live\/([\w-]+)$/;

/** Video id from a `/live/<video-id>` pathname, else null. */
export function livePathVideoId(pathname: string): string | null {
	return pathname.match(LIVE_PATH_ID_PATTERN)?.[1] ?? null;
}

/** Classic watch path: exactly `/watch`. */
export function isWatchMainPath(pathname: string): boolean {
	return pathname === '/watch';
}

/** Live-page URL shape: exactly one `/live/<video-id>` segment. */
export function isLivePath(pathname: string): boolean {
	return livePathVideoId(pathname) !== null;
}

/** Paths the watch-main surface supports: classic watch paths and live paths. */
export function isWatchMainCompatiblePath(pathname: string): boolean {
	return isWatchMainPath(pathname) || isLivePath(pathname);
}
