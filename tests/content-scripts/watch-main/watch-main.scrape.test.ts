import { describe, expect, it } from 'vitest';
import { scrapeWatchMain } from '@/content-scripts/surfaces/watch-main/scrape.watchMain';
import { assertHappyPathScrape } from '../_helpers/assertHappyPathScrape';
import { loadFixture } from '../_fixtures/loadFixture';

describe('watch-main scrape', () => {
	it('scrapes happy-path fixture', () => {
		// arrange
		loadFixture('watch-main');

		// act
		const result = scrapeWatchMain();

		// assert
		assertHappyPathScrape(result);
	});

	it('returns multiple co-authors on a collab watch page', () => {
		// arrange
		loadFixture('watch-main', 'multi-author');

		// act
		const result = scrapeWatchMain();

		// assert
		expect('reason' in result).toBe(false);
		if ('reason' in result) return;
		const aliases = [...new Set(result.authors.map((a) => a.alias))];
		expect(aliases.length).toBeGreaterThanOrEqual(2);
		expect(aliases).toEqual(expect.arrayContaining(['NationalGeographic', 'NatGeoAnimals']));
	});

	it('resolves the author from the owner avatar link when the channel name link is a channel id', () => {
		// arrange
		loadFixture('watch-main', 'owner-channel-uc-link');

		// act
		const result = scrapeWatchMain();

		// assert
		expect('reason' in result).toBe(false);
		if ('reason' in result) return;
		expect(result.videoId).toBe('--7Nufi5d9s');
		expect(result.videoTitle.trim().length).toBeGreaterThan(0);
		expect(result.authors).toEqual([{ alias: 'AIDAOFFICIAL1', name: 'AIDA' }]);
	});

	it('scrapes co-authors from the from-page script after SPA navigation', () => {
		// arrange
		loadFixture('watch-main', 'multi-author-spa-nav', {
			url: 'https://www.youtube.com/watch?v=sTz4BIb2pDY'
		});

		// act
		const result = scrapeWatchMain();

		// assert
		expect('reason' in result).toBe(false);
		if ('reason' in result) return;
		expect(result.videoId).toBe('sTz4BIb2pDY');
		expect(result.videoTitle).toBe('СТАФФ 099. Вайбкодинг или Спек Дривен - что выбрать в 2026?');
		const aliases = [...new Set(result.authors.map((a) => a.alias))];
		expect(aliases.length).toBeGreaterThanOrEqual(2);
		expect(aliases).toEqual(expect.arrayContaining(['javaswag', 'apkhmv']));
		expect(aliases.every((alias) => !alias.startsWith('UC'))).toBe(true);
	});
});
