import { describe, expect, it } from 'vitest'
import { scrapeSearchCard } from '@/content-scripts/surfaces/search/scrape.search'
import { assertHappyPathScrape } from '../_helpers/assertHappyPathScrape'
import { loadFixture } from '../_fixtures/loadFixture'

describe('search scrape', () => {
	it('scrapes happy-path fixture', () => {
		// arrange
		loadFixture('search')
		const card = document.querySelector('ytd-video-renderer')
		expect(card).not.toBeNull()

		// act
		const result = scrapeSearchCard(card!)

		// assert
		assertHappyPathScrape(result)
	})
})
