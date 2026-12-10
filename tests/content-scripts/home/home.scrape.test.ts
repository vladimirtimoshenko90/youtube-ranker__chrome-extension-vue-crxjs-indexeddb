import { describe, expect, it } from 'vitest'
import { scrapeHomeCard } from '@/content-scripts/surfaces/home/scrape.home'
import { assertHappyPathScrape } from '../_helpers/assertHappyPathScrape'
import { loadFixture } from '../_fixtures/loadFixture'

describe('home scrape', () => {
	it('scrapes happy-path fixture', () => {
		// arrange
		loadFixture('home')
		const card = document.querySelector('yt-lockup-view-model')
		expect(card).not.toBeNull()

		// act
		const result = scrapeHomeCard(card!)

		// assert
		assertHappyPathScrape(result)
	})
})
