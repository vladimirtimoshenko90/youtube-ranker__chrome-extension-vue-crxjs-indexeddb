import type { ScrapeResult } from '../../shared/ScrapedVideoData';

export function scrapeWatchPlaylistRow(el_row: Element): ScrapeResult {
	const href = el_row.querySelector('a#wc-endpoint')?.getAttribute('href') ?? '';
	const videoId = href.match(/[?&]v=([\w-]+)/)?.[1];
	if (!videoId) return { reason: 'missing-video-id' };

	const videoTitle = el_row.querySelector('#video-title')?.textContent?.trim();
	if (!videoTitle) return { reason: 'missing-video-title' };

	return { videoId, videoTitle, authors: [] };
}
