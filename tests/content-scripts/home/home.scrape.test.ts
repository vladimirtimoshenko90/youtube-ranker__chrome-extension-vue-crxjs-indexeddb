import { describe, expect, it } from 'vitest';
import { scrapeHomeCard } from '@/content-scripts/surfaces/home/scrape.home';
import { assertHappyPathScrape } from '../_helpers/assertHappyPathScrape';
import { loadFixture } from '../_fixtures/loadFixture';

describe('home scrape', () => {
	it('scrapes happy-path fixture', () => {
		// arrange
		loadFixture('home');
		const el_card = document.querySelector('yt-lockup-view-model');
		expect(el_card).not.toBeNull();

		// act
		const result = scrapeHomeCard(el_card!);

		// assert
		assertHappyPathScrape(result);
	});

	it('returns multiple co-authors on a collab home card', () => {
		// arrange
		loadFixture('home', 'multi-author');
		const el_card = document.querySelector('yt-lockup-view-model');
		expect(el_card).not.toBeNull();
		expect(el_card!.querySelector('a[href*="/@"]')).toBeNull();

		// act
		const result = scrapeHomeCard(el_card!);

		// assert
		expect('reason' in result).toBe(false);
		if ('reason' in result) return;
		const aliases = [...new Set(result.authors.map((a) => a.alias))];
		expect(aliases.length).toBeGreaterThanOrEqual(2);
		expect(aliases).toEqual(expect.arrayContaining(['NatGeo', 'NatGeoAnimals']));
	});
});
