import { describe, expect, it } from 'vitest';
import { scrapeSearchCard } from '@/content-scripts/surfaces/search/scrape.search';
import { assertHappyPathScrape } from '../_helpers/assertHappyPathScrape';
import { loadFixture } from '../_fixtures/loadFixture';

describe('search scrape', () => {
	it('scrapes happy-path fixture', () => {
		// arrange
		loadFixture('search');
		const el_card = document.querySelector('ytd-video-renderer');
		expect(el_card).not.toBeNull();

		// act
		const result = scrapeSearchCard(el_card!);

		// assert
		assertHappyPathScrape(result);
	});

	it('returns multiple co-authors on a collab search row', () => {
		// arrange
		loadFixture('search', 'multi-author');
		const el_card = document.querySelector('ytd-video-renderer');
		expect(el_card).not.toBeNull();

		// act
		const result = scrapeSearchCard(el_card!);

		// assert
		expect('reason' in result).toBe(false);
		if ('reason' in result) return;
		const aliases = [...new Set(result.authors.map((a) => a.alias))];
		expect(aliases.length).toBeGreaterThanOrEqual(2);
		expect(aliases).toEqual(expect.arrayContaining(['dekonstruct2', 'chinacode1', 'ГолосДикойПрироды-к4м']));
		expect(aliases.every((alias) => !alias.startsWith('UC'))).toBe(true);
	});
});
