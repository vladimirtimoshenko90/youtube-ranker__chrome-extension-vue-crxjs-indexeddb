/**
 * Helpers for a parsed `ytInitialData` object (watch-main owner / lockup collab / search videoRenderer collab authors).
 * Does not touch the page DOM — callers supply the object (or script text for parse).
 *
 * Watch-main may use `parseYtInitialDataScript` + `watchAuthorsFromYtInitialData` for
 * collab-shaped owner chrome. Channel and home multi-author may use
 * `lockupCollabAuthorsFromYtInitialData` for lockup dialog listItems.
 * Search multi-author may use `videoRendererCollabAuthorsFromYtInitialData` for
 * `videoRenderer` collab dialog listItems.
 * Do not re-export `homeAuthorsFromYtInitialData` for inject surfaces.
 */
import type { ScrapedAuthorData } from './ScrapedVideoData';
import { aliasFromPath, aliasFromText } from './scrape.util';

/** Parse `var ytInitialData = {…}` from a script tag’s text. */
export function parseYtInitialDataScript(scriptText: string): unknown | null {
	const marker = 'ytInitialData = ';
	const start = scriptText.indexOf(marker);
	if (start === -1) return null;

	const braceAt = start + marker.length;
	if (scriptText[braceAt] !== '{') return null;

	let depth = 0;
	let inString = false;
	let escaped = false;
	let end = -1;
	for (let i = braceAt; i < scriptText.length; i++) {
		const ch = scriptText[i];
		if (inString) {
			if (escaped) escaped = false;
			else if (ch === '\\') escaped = true;
			else if (ch === '"') inString = false;
			continue;
		}
		if (ch === '"') inString = true;
		else if (ch === '{') depth++;
		else if (ch === '}') {
			depth--;
			if (depth === 0) {
				end = i;
				break;
			}
		}
	}
	if (end === -1) return null;

	try {
		return JSON.parse(scriptText.slice(braceAt, end + 1));
	} catch {
		return null;
	}
}

/** Walk nested YouTube command trees for browseEndpoint (JSON only). */
function browseEndpoint(node: unknown): { browseId?: string; canonicalBaseUrl?: string } | null {
	if (!node || typeof node !== 'object') return null;
	const record = node as Record<string, unknown>;
	const direct = record.browseEndpoint as { browseId?: string; canonicalBaseUrl?: string } | undefined;
	if (direct?.browseId || direct?.canonicalBaseUrl) return direct;

	const nested = (record.onTap as { innertubeCommand?: unknown } | undefined)?.innertubeCommand;
	if (nested) return browseEndpoint(nested);

	for (const run of (record.commandRuns as unknown[] | undefined) ?? []) {
		const found = browseEndpoint(run);
		if (found) return found;
	}
	if (record.navigationEndpoint) return browseEndpoint(record.navigationEndpoint);
	if (record.innertubeCommand) return browseEndpoint(record.innertubeCommand);
	return null;
}

/** `showDialogCommand` → dialog `listItems` under `node` (owner nav or lockup metadata). */
function dialogListItemsFrom(node: unknown, depth = 0): unknown[] | null {
	if (!node || typeof node !== 'object' || depth > 40) return null;
	if (Array.isArray(node)) {
		for (const item of node) {
			const found = dialogListItemsFrom(item, depth + 1);
			if (found) return found;
		}
		return null;
	}
	const record = node as Record<string, any>;
	const listItems =
		record.showDialogCommand?.panelLoadingStrategy?.inlineContent?.dialogViewModel?.customContent?.listViewModel
			?.listItems;
	if (Array.isArray(listItems)) return listItems;

	for (const value of Object.values(record)) {
		const found = dialogListItemsFrom(value, depth + 1);
		if (found) return found;
	}
	return null;
}

/**
 * Authors from collab dialog `listItems`.
 * Alias: `aliasFromPath(canonicalBaseUrl) ?? aliasFromText(subtitle)` — never `UC…`.
 */
function authorsFromDialogListItems(listItems: unknown[]): ScrapedAuthorData[] {
	const authors: ScrapedAuthorData[] = [];
	const seen = new Set<string>();
	for (const item of listItems) {
		const row = item as Record<string, any> | null | undefined;
		const title = row?.listItemViewModel?.title;
		const subtitle = row?.listItemViewModel?.subtitle;
		const browse = browseEndpoint(title);
		const name = (title?.content as string | undefined)?.trim();
		const alias = aliasFromPath(browse?.canonicalBaseUrl) ?? aliasFromText(subtitle?.content);
		if (!alias || !name || seen.has(alias)) continue;
		seen.add(alias);
		authors.push({ alias, name });
	}
	return authors;
}

/** Authors from a videoOwnerRenderer-shaped object (collab dialog list or single owner). */
function authorsFromOwnerRenderer(owner: unknown): ScrapedAuthorData[] {
	if (!owner || typeof owner !== 'object') return [];
	const data = owner as Record<string, any>;

	const listItems = dialogListItemsFrom(data);
	if (listItems?.length) {
		const authors = authorsFromDialogListItems(listItems);
		if (authors.length) return authors;
	}

	const browse = browseEndpoint(data.navigationEndpoint) ?? browseEndpoint(data.title?.runs?.[0]);
	const name = (data.title?.runs?.[0]?.text as string | undefined)?.trim() ?? '';
	const alias = aliasFromPath(browse?.canonicalBaseUrl);
	if (!alias || !name) return [];
	return [{ alias, name }];
}

function ownerRendererFromContentsItem(item: unknown): unknown {
	if (!item || typeof item !== 'object') return null;
	return (item as Record<string, any>).videoSecondaryInfoRenderer?.owner?.videoOwnerRenderer ?? null;
}

/** Owner / collab authors from a watch-shaped `ytInitialData` object for the current `v=`. */
export function watchAuthorsFromYtInitialData(videoId: string, data: unknown): ScrapedAuthorData[] {
	if (!data || typeof data !== 'object') return [];

	const record = data as Record<string, any>;
	const dataVideoId = record.currentVideoEndpoint?.watchEndpoint?.videoId;
	if (dataVideoId && dataVideoId !== videoId) return [];

	const contents = record.contents?.twoColumnWatchNextResults?.results?.results?.contents ?? [];
	let best: ScrapedAuthorData[] = [];
	for (const item of contents) {
		const authors = authorsFromOwnerRenderer(ownerRendererFromContentsItem(item));
		if (authors.length > best.length) best = authors;
	}
	return best;
}

/** Find lockupViewModel with matching contentId. */
function findLockupByContentId(node: unknown, videoId: string): Record<string, any> | null {
	if (!node || typeof node !== 'object') return null;
	if (Array.isArray(node)) {
		for (const item of node) {
			const found = findLockupByContentId(item, videoId);
			if (found) return found;
		}
		return null;
	}
	const record = node as Record<string, any>;
	if (record.contentId === videoId && record.metadata?.lockupMetadataViewModel) {
		return record;
	}
	for (const value of Object.values(record)) {
		const found = findLockupByContentId(value, videoId);
		if (found) return found;
	}
	return null;
}

/** Authors from a home/search-style lockupViewModel (metadata canonicalBaseUrl). */
function authorsFromLockup(lockup: Record<string, any>): ScrapedAuthorData[] {
	const meta = lockup.metadata?.lockupMetadataViewModel;
	if (!meta) return [];

	const rows = meta.metadata?.contentMetadataViewModel?.metadataRows ?? [];
	for (const row of rows) {
		for (const part of row.metadataParts ?? []) {
			const text = part?.text;
			const browse = browseEndpoint(text);
			const name = (text?.content as string | undefined)?.trim();
			const alias = aliasFromPath(browse?.canonicalBaseUrl);
			if (alias && name) {
				return [{ alias, name }];
			}
		}
	}
	return [];
}

/**
 * Collab dialog authors from a lockup matching `videoId` (`contentId`).
 * Prefers dialog `listItems` under that lockup; does not use metadata `canonicalBaseUrl` alone.
 */
export function lockupCollabAuthorsFromYtInitialData(videoId: string, data: unknown): ScrapedAuthorData[] {
	if (!data || typeof data !== 'object') return [];
	const lockup = findLockupByContentId(data, videoId);
	if (!lockup) return [];
	const listItems = dialogListItemsFrom(lockup);
	if (!listItems?.length) return [];
	return authorsFromDialogListItems(listItems);
}

/** Find `videoRenderer` with matching `videoId`. */
function findVideoRendererByVideoId(node: unknown, videoId: string): Record<string, any> | null {
	if (!node || typeof node !== 'object') return null;
	if (Array.isArray(node)) {
		for (const item of node) {
			const found = findVideoRendererByVideoId(item, videoId);
			if (found) return found;
		}
		return null;
	}
	const record = node as Record<string, any>;
	const renderer = record.videoRenderer;
	if (renderer && typeof renderer === 'object' && renderer.videoId === videoId) {
		return renderer;
	}
	for (const value of Object.values(record)) {
		const found = findVideoRendererByVideoId(value, videoId);
		if (found) return found;
	}
	return null;
}

/**
 * Collab dialog authors from a search `videoRenderer` matching `videoId`.
 * Prefers dialog `listItems` under that renderer; does not use lockup finders.
 */
export function videoRendererCollabAuthorsFromYtInitialData(videoId: string, data: unknown): ScrapedAuthorData[] {
	if (!data || typeof data !== 'object') return [];
	const renderer = findVideoRendererByVideoId(data, videoId);
	if (!renderer) return [];
	const listItems = dialogListItemsFrom(renderer);
	if (!listItems?.length) return [];
	return authorsFromDialogListItems(listItems);
}

/** Author(s) for a home card from browse-shaped `ytInitialData` lockup matching `videoId`. */
function homeAuthorsFromYtInitialData(videoId: string, data: unknown): ScrapedAuthorData[] {
	if (!data || typeof data !== 'object') return [];
	const lockup = findLockupByContentId(data, videoId);
	if (!lockup) return [];
	return authorsFromLockup(lockup);
}

/** Keep private; do not export for inject surfaces. */
void homeAuthorsFromYtInitialData;
