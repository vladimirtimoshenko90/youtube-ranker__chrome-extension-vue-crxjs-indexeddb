import { describe, expect, it } from 'vitest'
import { scrapeWatchMain } from '@/content-scripts/surfaces/watch-main/scrape.watchMain'
import { isChannelId } from '@/content-scripts/shared/scrapeUtils'
import { assertHappyPathScrape } from '../_helpers/assertHappyPathScrape'
import { loadFixture, SURFACE_MARKERS, SURFACE_URLS } from '../_fixtures/loadFixture'

describe('watch-main scrape', () => {
	it('scrapes happy-path fixture', () => {
		// arrange
		loadFixture('watch-main')

		// act
		const result = scrapeWatchMain()

		// assert
		assertHappyPathScrape(result)
	})

	it('resolves after soft navigation', () => {
		// arrange
		loadFixture('watch-main', 'nav-after-home')
		expect(window.location.href).toBe(SURFACE_URLS['watch-main'])
		expect(document.querySelector(SURFACE_MARKERS['watch-main'])).not.toBeNull()
		expect(document.querySelector('#primary-inner a[href*="/channel/UC"]')).not.toBeNull()
		expect(
			document.querySelector('ytd-video-owner-renderer a')?.getAttribute('href')
		).toContain('/@')

		// act
		const result = scrapeWatchMain()

		// assert
		assertHappyPathScrape(result)
		expect(result!.authors.some((a) => a.id === 'UCkEBDbzLyH-LbB2FgMoSMaQ')).toBe(true)
	})

	it('returns multiple co-authors on a collab watch page', () => {
		// arrange
		loadFixture('watch-main', 'multi-author')

		// act
		const result = scrapeWatchMain()

		// assert
		expect(result).not.toBeNull()
		const authorIds = [...new Set(result!.authors.map((a) => a.id).filter(isChannelId))]
		expect(authorIds.length).toBeGreaterThanOrEqual(2)
	})
})




