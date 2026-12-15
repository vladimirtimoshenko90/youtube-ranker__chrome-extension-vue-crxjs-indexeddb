/**
 * Helpers for a parsed `ytInitialData` object (watch-main owner / home lockup authors).
 * Does not touch the page DOM — callers supply the object (or script text for parse).
 */
import type { AuthorInput } from '@/infrastructure/storage';
import { aliasFromPath, aliasFromText, isChannelId } from './scrape.util';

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
function browseEndpoint(
	node: unknown
): { browseId?: string; canonicalBaseUrl?: string } | null {
	if (!node || typeof node !== 'object') return null;
	const record = node as Record<string, unknown>;
	const direct = record.browseEndpoint as
		| { browseId?: string; canonicalBaseUrl?: string }
		| undefined;
	if (direct?.browseId) return direct;

	const nested = (record.onTap as { innertubeCommand?: unknown } | undefined)?.innertubeCommand;
	if (nested) return browseEndpoint(nested);

	for (const run of (record.commandRuns as unknown[] | undefined) ?? []) {
		const found = browseEndpoint(run);
		if (found?.browseId) return found;
	}
	if (record.navigationEndpoint) return browseEndpoint(record.navigationEndpoint);
	if (record.innertubeCommand) return browseEndpoint(record.innertubeCommand);
	return null;
}

/** Authors from a videoOwnerRenderer-shaped object (collab dialog list or single owner). */
function authorsFromOwnerRenderer(owner: unknown): AuthorInput[] {
	if (!owner || typeof owner !== 'object') return [];
	const data = owner as Record<string, any>;

	const listItems =
		data.navigationEndpoint?.showDialogCommand?.panelLoadingStrategy?.inlineContent?.dialogViewModel
			?.customContent?.listViewModel?.listItems;

	if (Array.isArray(listItems)) {
		const authors: AuthorInput[] = [];
		const seen = new Set<string>();
		for (const item of listItems) {
			const title = item?.listItemViewModel?.title;
			const subtitle = item?.listItemViewModel?.subtitle;
			const browse = browseEndpoint(title);
			const id = browse?.browseId as string | undefined;
			const name = (title?.content as string | undefined)?.trim();
			if (!isChannelId(id) || !name || seen.has(id)) continue;
			seen.add(id);
			authors.push({
				id,
				name,
				alias: aliasFromPath(browse?.canonicalBaseUrl) ?? aliasFromText(subtitle?.content)
			});
		}
		if (authors.length) return authors;
	}

	const browse = browseEndpoint(data.navigationEndpoint) ?? browseEndpoint(data.title?.runs?.[0]);
	const name = (data.title?.runs?.[0]?.text as string | undefined)?.trim() ?? '';
	if (!isChannelId(browse?.browseId) || !name) return [];
	return [{ id: browse.browseId, name, alias: aliasFromPath(browse.canonicalBaseUrl) }];
}

/** Owner / collab authors from a watch-shaped `ytInitialData` object for the current `v=`. */
export function watchAuthorsFromYtInitialData(videoId: string, data: unknown): AuthorInput[] {
	if (!data || typeof data !== 'object') return [];

	const record = data as Record<string, any>;
	const dataVideoId = record.currentVideoEndpoint?.watchEndpoint?.videoId;
	if (dataVideoId && dataVideoId !== videoId) return [];

	const contents = record.contents?.twoColumnWatchNextResults?.results?.results?.contents ?? [];
	for (const item of contents) {
		const authors = authorsFromOwnerRenderer(
			item?.videoSecondaryInfoRenderer?.owner?.videoOwnerRenderer
		);
		if (authors.length) return authors;
	}
	return [];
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

/** Authors from a home/search-style lockupViewModel (metadata browseId). */
function authorsFromLockup(lockup: Record<string, any>): AuthorInput[] {
	const meta = lockup.metadata?.lockupMetadataViewModel;
	if (!meta) return [];

	const rows = meta.metadata?.contentMetadataViewModel?.metadataRows ?? [];
	for (const row of rows) {
		for (const part of row.metadataParts ?? []) {
			const text = part?.text;
			const browse = browseEndpoint(text);
			const name = (text?.content as string | undefined)?.trim();
			if (isChannelId(browse?.browseId) && name) {
				return [
					{
						id: browse.browseId,
						name,
						alias: aliasFromPath(browse.canonicalBaseUrl)
					}
				];
			}
		}
	}
	return [];
}

/** Author(s) for a home card from browse-shaped `ytInitialData` lockup matching `videoId`. */
export function homeAuthorsFromYtInitialData(videoId: string, data: unknown): AuthorInput[] {
	if (!data || typeof data !== 'object') return [];
	const lockup = findLockupByContentId(data, videoId);
	if (!lockup) return [];
	return authorsFromLockup(lockup);
}
