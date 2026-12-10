import { describe, it } from 'vitest'
import { scrapeWatchMain } from '@/content-scripts/surfaces/watch-main/scrape.watchMain'
import { assertHappyPathScrape } from '../_helpers/assertHappyPathScrape'
import { loadFixture } from '../_fixtures/loadFixture'

describe('watch-main scrape', () => {
	it('scrapes happy-path fixture', () => {
		// arrange
		loadFixture('watch-main')

		// act
		const result = scrapeWatchMain()

		// assert
		assertHappyPathScrape(result)
	})
})
