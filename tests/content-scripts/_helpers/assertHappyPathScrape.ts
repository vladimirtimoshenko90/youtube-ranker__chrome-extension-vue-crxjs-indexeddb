import { expect } from 'vitest';
import { isScrapeFailure, type ScrapedVideoData, type ScrapeResult } from '@/content-scripts/shared/ScrapedVideoData';

export function assertHappyPathScrape(result: ScrapeResult): asserts result is ScrapedVideoData {
	expect(isScrapeFailure(result)).toBe(false);
	if (isScrapeFailure(result)) return;
	expect(result.videoId).toBeTruthy();
	expect(result.videoTitle.trim().length).toBeGreaterThan(0);
	expect(result.authors.length).toBeGreaterThanOrEqual(1);
	expect(result.authors.every((a) => a.alias.trim().length > 0)).toBe(true);
}
