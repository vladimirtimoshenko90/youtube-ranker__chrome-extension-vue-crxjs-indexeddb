import type { AuthorInput } from '@/infrastructure/storage';

const CHANNEL_ID_RE = /^UC[\w-]+$/;

export function isChannelId(id: string | null | undefined): id is string {
	return !!id && CHANNEL_ID_RE.test(id);
}

export function aliasFromPath(path: string | null | undefined): string | null {
	if (!path) return null;
	const match = path.match(/\/@([^/?#]+)/);
	return match ? decodeURIComponent(match[1]) : null;
}

export function aliasFromText(text: string | null | undefined): string | null {
	if (!text) return null;
	const match = text.replace(/[\u200e\u200f\u2066-\u2069]/g, '').match(/@([\w.-]+)/);
	return match ? match[1] : null;
}

/** `{ id, title }` from a watch link (`a` with `?v=` and link text). */
export function videoInfoFromLink(
	el_link: Element | null | undefined
): { id: string; title: string } | null {
	const id = el_link?.getAttribute('href')?.match(/[?&]v=([\w-]+)/)?.[1] ?? null;
	const title = el_link?.textContent?.trim();
	if (!id || !title) return null;
	return { id, title };
}

/** Channel page identity: meta, else `/channel/UC…` path. */
export function pageChannelId(): string | null {
	const fromMeta = document
		.querySelector('meta[itemprop="channelId"]')
		?.getAttribute('content')
		?.trim();
	if (isChannelId(fromMeta)) return fromMeta;

	const fromPath = window.location.pathname.match(/^\/channel\/(UC[\w-]+)/)?.[1];
	return isChannelId(fromPath) ? fromPath : null;
}

/** Name from element (or inner link); UC from `/channel/` href or explicit fallback id. */
export function authorFromDom(
	el: Element | null | undefined,
	fallbackId?: string | null
): AuthorInput | null {
	if (!el) return null;

	const el_link =
		el.tagName === 'A' ? el : el.querySelector('a[href*="/channel/"], a[href^="/@"]');
	const name = (el_link?.textContent ?? el.textContent)?.trim() ?? '';
	if (!name) return null;

	const href = el_link?.getAttribute('href')?.trim() ?? '';
	const id = href.match(/\/channel\/(UC[\w-]+)/)?.[1] ?? fallbackId ?? null;
	if (!isChannelId(id)) return null;

	return { id, name, alias: aliasFromPath(href) };
}
