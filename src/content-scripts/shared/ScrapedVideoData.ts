/** Scraped author page facts (alias from `/@…` + display name). */
export type ScrapedAuthorData = {
	alias: string;
	name: string;
};

/** Scraped video id/title + authors used to mount the ratings widget. */
export type ScrapedVideoData = {
	videoId: string;
	videoTitle: string;
	authors: ScrapedAuthorData[];
};

/** First missing required field a surface scrape could not satisfy. */
export type ScrapeFailureReason = 'missing-video-id' | 'missing-video-title' | 'missing-author';

/** Typed first-failure from a surface scrape. */
export type ScrapeFailure = {
	reason: ScrapeFailureReason;
};

export function isScrapeFailure<T extends object>(result: T | ScrapeFailure): result is ScrapeFailure {
	return 'reason' in result;
}

/** Success data or typed first-failure from a surface scrape. */
export type ScrapeResult = ScrapedVideoData | ScrapeFailure;
