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

/** `@handle` from dialog subtitle text (strips bidi isolates YouTube wraps around handles). */
export function aliasFromText(text: string | null | undefined): string | null {
	if (!text) return null;
	const match = text.replace(/[\u200e\u200f\u2066-\u2069]/g, '').match(/@([\w.-]+)/);
	return match ? match[1] : null;
}

/** Video id + title from a card's watch anchor; null if either is missing. */
export function videoFromAnchor(
	link: Element | null | undefined,
	titleEl?: Element | null
): { videoId: string; videoTitle: string } | null {
	if (!link) return null;
	const videoId = link.getAttribute('href')?.match(/[?&]v=([\w-]+)/)?.[1] ?? null;
	const videoTitle = (titleEl ?? link).textContent?.trim() ?? '';
	if (!videoId || !videoTitle) return null;
	return { videoId, videoTitle };
}

/**
 * Best-effort author from a channel anchor.
 * Needs a UC… id (`/channel/UC…` in href, or `fallbackId`); `/@alias` alone is not enough.
 */
export function authorFromChannelAnchor(
	link: Element | null | undefined,
	fallbackId?: string | null
): AuthorInput | null {
	if (!link) return null;
	const name = link.textContent?.trim();
	if (!name) return null;

	const href = link.getAttribute('href')?.trim() ?? '';
	const id = href.match(/\/channel\/(UC[\w-]+)/)?.[1] ?? fallbackId ?? null;
	if (!isChannelId(id)) return null;

	return { id, name, alias: aliasFromPath(href) };
}

/** UC… from page microdata / channel meta when present (watch or channel pages). */
export function pageChannelId(): string | null {
	const fromMeta = document
		.querySelector('meta[itemprop="channelId"]')
		?.getAttribute('content')
		?.trim();
	if (isChannelId(fromMeta)) return fromMeta;

	const fromMicroformat = document
		.querySelector('#microformat span[itemprop="author"] link[itemprop="url"]')
		?.getAttribute('href')
		?.match(/\/channel\/(UC[\w-]+)/)?.[1];
	return isChannelId(fromMicroformat) ? fromMicroformat : null;
}
