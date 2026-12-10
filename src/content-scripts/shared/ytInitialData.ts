/**
 * ytInitialData access for home: parse once, index lockups by video id, look up.
 * On miss (scroll / SPA), merge from live rich-grid / card polymer payloads.
 */
import type { AuthorInput } from '@/infrastructure/storage';
import type { ScrapedVideoData } from './ScrapedVideoData';
import { aliasFromPath, aliasFromText, browseEndpoint, isChannelId } from './scrapeUtils';

let index: Map<string, ScrapedVideoData> | null = null;
let indexPath: string | null = null;
let lastLiveMergeAt = 0;

function parseYtInitialData(): unknown | null {
	const text = Array.from(document.querySelectorAll('script'))
		.map((el) => el.textContent ?? '')
		.find((t) => t.includes('ytInitialData'));
	if (!text) return null;

	const marker = 'ytInitialData = ';
	const start = text.indexOf(marker);
	if (start === -1) return null;

	const braceAt = start + marker.length;
	if (text[braceAt] !== '{') return null;

	let depth = 0;
	let inString = false;
	let quote: '"' | "'" | null = null;
	let escaped = false;
	let end = -1;
	for (let i = braceAt; i < text.length; i++) {
		const ch = text[i];
		if (inString) {
			if (escaped) escaped = false;
			else if (ch === '\\') escaped = true;
			else if (ch === quote) {
				inString = false;
				quote = null;
			}
			continue;
		}
		if (ch === '"' || ch === "'") {
			inString = true;
			quote = ch;
		} else if (ch === '{') depth++;
		else if (ch === '}') {
			depth--;
			if (depth === 0) {
				end = i;
				break;
			}
		}
	}
	if (end === -1) return null;

	const slice = text.slice(braceAt, end + 1);
	try {
		return JSON.parse(slice);
	} catch {
		try {
			return new Function(`return (${slice})`)();
		} catch {
			return null;
		}
	}
}

function authorsFromLockup(lockup: Record<string, any>): AuthorInput[] {
	const image = lockup.metadata?.lockupMetadataViewModel?.image;

	const listItems =
		image?.avatarStackViewModel?.rendererContext?.commandContext?.onTap?.innertubeCommand
			?.showDialogCommand?.panelLoadingStrategy?.inlineContent?.dialogViewModel?.customContent
			?.listViewModel?.listItems;

	if (Array.isArray(listItems)) {
		const authors: AuthorInput[] = [];
		const seen = new Set<string>();
		for (const item of listItems) {
			const vm = item?.listItemViewModel;
			if (!vm) continue;
			const browse =
				browseEndpoint(vm.title) ??
				browseEndpoint(vm.rendererContext?.commandContext?.onTap?.innertubeCommand);
			const id = browse?.browseId;
			const name = vm.title?.content?.trim();
			if (!isChannelId(id) || !name || seen.has(id)) continue;
			seen.add(id);
			authors.push({
				id,
				name,
				alias: aliasFromPath(browse?.canonicalBaseUrl) ?? aliasFromText(vm.subtitle?.content)
			});
		}
		if (authors.length) return authors;
	}

	const textPart =
		lockup.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel?.metadataRows?.[0]
			?.metadataParts?.[0]?.text;
	const name = textPart?.content?.trim() ?? '';
	const browse =
		browseEndpoint(
			image?.decoratedAvatarViewModel?.rendererContext?.commandContext?.onTap?.innertubeCommand
		) ?? browseEndpoint(textPart);
	if (!isChannelId(browse?.browseId) || !name) return [];
	return [{ id: browse.browseId, name, alias: aliasFromPath(browse.canonicalBaseUrl) }];
}

function fromLockup(vm: unknown): ScrapedVideoData | null {
	if (!vm || typeof vm !== 'object') return null;
	const lockup = vm as Record<string, any>;
	const videoId = typeof lockup.contentId === 'string' ? lockup.contentId : null;
	if (!videoId) return null;

	const authors = authorsFromLockup(lockup);
	if (!authors.length) return null;

	return {
		videoId,
		videoTitle: lockup.metadata?.lockupMetadataViewModel?.title?.content?.trim() || videoId,
		authors
	};
}

function indexLockups(root: unknown, into: Map<string, ScrapedVideoData>): void {
	if (!root || typeof root !== 'object') return;
	const seen = new WeakSet<object>();

	const walk = (node: unknown) => {
		if (!node || typeof node !== 'object' || seen.has(node)) return;
		seen.add(node);

		const record = node as Record<string, any>;
		if (typeof record.contentId === 'string' && record.metadata?.lockupMetadataViewModel) {
			const scraped = fromLockup(record);
			if (scraped) into.set(scraped.videoId, scraped);
		}

		if (Array.isArray(node)) {
			for (const item of node) walk(item);
			return;
		}
		for (const value of Object.values(record)) walk(value);
	};

	walk(root);
}

function polymerData(el: Element | null | undefined): unknown {
	if (!el) return null;
	return (el as Element & { data?: unknown; __data?: unknown }).data ?? (el as any).__data ?? null;
}

function ensureIndex(): Map<string, ScrapedVideoData> {
	const path = window.location.pathname;
	if (path !== indexPath) {
		indexPath = path;
		index = null;
	}
	if (index) return index;

	index = new Map();
	const data = parseYtInitialData();
	if (data) indexLockups(data, index);
	return index;
}

function fillFromLive(el_card: Element): void {
	const map = ensureIndex();
	const now = Date.now();
	if (now - lastLiveMergeAt >= 900) {
		lastLiveMergeAt = now;
		indexLockups(polymerData(document.querySelector('ytd-rich-grid-renderer')), map);
	}

	let el_node: Element | null = el_card;
	for (let i = 0; i < 4 && el_node; i++) {
		const raw = polymerData(el_node);
		if (raw && typeof raw === 'object') {
			const record = raw as Record<string, any>;
			const scraped =
				fromLockup(record.lockupViewModel) ??
				fromLockup(record.content?.lockupViewModel) ??
				fromLockup(record);
			if (scraped) {
				map.set(scraped.videoId, scraped);
				return;
			}
		}
		el_node = el_node.parentElement;
	}
}

/** Look up home video metadata; `el_card` enables scroll/SPA fill when id is missing from the script blob. */
export function getHomeVideoFromYtData(videoId: string, el_card?: Element): ScrapedVideoData | null {
	const map = ensureIndex();
	const hit = map.get(videoId);
	if (hit?.authors.length) return hit;

	if (el_card) {
		fillFromLive(el_card);
		const again = map.get(videoId);
		if (again?.authors.length) return again;
	}

	return null;
}

document.addEventListener('yt-navigate-finish', () => {
	index = null;
	indexPath = null;
});
