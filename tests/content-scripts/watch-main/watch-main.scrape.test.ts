import { describe, it } from 'vitest'
import { scrapeWatchMain } from '@/content-scripts/surfaces/watch-main/scrape.watchMain'
import { assertHappyPathScrape } from '../assertHappyPathScrape'
import { loadFixture } from '../fixtures/loadFixture'

describe('watch-main scrape', () => {
	it('scrapes happy-path fixture', () => {
		loadFixture('watch-main')
		assertHappyPathScrape(scrapeWatchMain())
	})
})
