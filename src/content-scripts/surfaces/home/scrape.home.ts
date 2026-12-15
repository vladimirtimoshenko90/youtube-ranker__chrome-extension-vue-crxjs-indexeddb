import type { AuthorInput } from '@/infrastructure/storage';
import type { ScrapedVideoData } from '../../shared/ScrapedVideoData';
import { authorFromDom, videoInfoFromLink } from '../../shared/scrape.util';
import {
	homeAuthorsFromYtInitialData,
	parseYtInitialDataScript
} from '../../shared/ytInitialData.util';

/** Read and parse script-tag `ytInitialData` from the page (DOM → object). */
function ytInitialDataFromPage(): unknown | null {
	const text = Array.from(document.querySelectorAll('script'))
		.map((el) => el.textContent ?? '')
		.find((t) => t.includes('ytInitialData'));
	if (!text) return null;
	return parseYtInitialDataScript(text);
}

/**
 * Authors: DOM `/channel/UC…` when present, else home lockup browseId in ytInitialData.
 * Live home cards are usually `/@handle` only.
 */
function homeAuthors(el: Element, videoId: string): AuthorInput[] {
	const el_author = el.querySelector('.ytLockupMetadataViewModelMetadata a');
	const authorInfo = authorFromDom(el_author);
	if (authorInfo) return [authorInfo];
	return homeAuthorsFromYtInitialData(videoId, ytInitialDataFromPage());
}

/** Home: DOM for id/title; authors from DOM UC or ytInitialData lockup. */
export function scrapeHomeCard(el: Element): ScrapedVideoData | null {
	const el_titleLink = el.querySelector('a.ytLockupMetadataViewModelTitle');
	const videoInfo = videoInfoFromLink(el_titleLink);
	if (!videoInfo) return null;

	const authors = homeAuthors(el, videoInfo.id);
	if (!authors.length) return null;

	return { videoId: videoInfo.id, videoTitle: videoInfo.title, authors };
}
