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
