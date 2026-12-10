import { expect } from 'vitest'
import { isChannelId } from '@/content-scripts/shared/scrapeUtils'
import type { ScrapedVideoData } from '@/content-scripts/shared/ScrapedVideoData'

export function assertHappyPathScrape(data: ScrapedVideoData | null): asserts data is ScrapedVideoData {
	expect(data).not.toBeNull()
	expect(data!.videoId).toBeTruthy()
	expect(data!.videoTitle.trim().length).toBeGreaterThan(0)
	expect(data!.authors.length).toBeGreaterThanOrEqual(1)
	expect(data!.authors.some((a) => isChannelId(a.id))).toBe(true)
}
