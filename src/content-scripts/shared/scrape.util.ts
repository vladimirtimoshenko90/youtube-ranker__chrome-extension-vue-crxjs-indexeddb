import type { ScrapeFailureReason, ScrapedAuthorData } from './ScrapedVideoData';

export function aliasFromPath(path: string | null | undefined): string | null {
	if (!path) return null;
	const match = path.match(/\/@([^/?#]+)/);
	return match ? decodeURIComponent(match[1]) : null;
}

export function aliasFromText(text: string | null | undefined): string | null {
	if (!text) return null;
	const match = text.replace(/[\u200e\u200f\u2066-\u2069]/g, '').match(/@([\p{L}\p{N}._-]+)/u);
	return match ? match[1] : null;
}

export type VideoInfoFromLinkResult = { id: string; title: string } | { reason: ScrapeFailureReason };

/** `{ id, title }` from a watch link (`a` with `?v=` and link text). */
export function videoInfoFromLink(el_link: Element | null | undefined): VideoInfoFromLinkResult {
	const id = el_link?.getAttribute('href')?.match(/[?&]v=([\w-]+)/)?.[1] ?? null;
	if (!id) return { reason: 'missing-video-id' };
	const title = el_link?.textContent?.trim();
	if (!title) return { reason: 'missing-video-title' };
	return { id, title };
}

/**
 * Author from explicit DOM: display name + `/@…` href.
 * `/channel/UC…` links are ignored for identity.
 */
export function authorFromDom(el: Element | null | undefined): ScrapedAuthorData | null {
	if (!el) return null;

	const el_link =
		el.tagName === 'A' && aliasFromPath(el.getAttribute('href')) ? el : el.querySelector('a[href*="/@"]');
	const href = el_link?.getAttribute('href')?.trim() ?? '';
	const alias = aliasFromPath(href);
	if (!alias) return null;

	const name = (el_link?.textContent ?? el.textContent)?.trim() ?? '';
	if (!name) return null;

	return { alias, name };
}
