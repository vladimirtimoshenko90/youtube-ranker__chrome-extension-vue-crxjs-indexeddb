import { expect } from 'vitest';
import type { ScrapedVideoData } from '@/content-scripts/shared/ScrapedVideoData';

export function assertHappyPathScrape(data: ScrapedVideoData | null): asserts data is ScrapedVideoData {
	expect(data).not.toBeNull();
	expect(data!.videoId).toBeTruthy();
	expect(data!.videoTitle.trim().length).toBeGreaterThan(0);
	expect(data!.authors.length).toBeGreaterThanOrEqual(1);
	expect(data!.authors.every((a) => a.alias.trim().length > 0)).toBe(true);
}
