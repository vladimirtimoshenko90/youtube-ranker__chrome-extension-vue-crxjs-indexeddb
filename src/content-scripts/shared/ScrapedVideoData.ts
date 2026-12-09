import type { AuthorInput } from '@/infrastructure/storage';

/** Scraped video id/title + authors used to mount the ratings widget. */
export type ScrapedVideoData = {
	videoId: string;
	videoTitle: string;
	authors: AuthorInput[];
};
