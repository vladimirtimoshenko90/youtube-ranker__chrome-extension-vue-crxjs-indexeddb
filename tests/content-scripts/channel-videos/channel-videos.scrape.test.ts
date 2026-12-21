import { describe, expect, it } from 'vitest';
import { scrapeChannelCard } from '@/content-scripts/surfaces/channel-videos/scrape.channelVideos';
import { assertHappyPathScrape } from '../_helpers/assertHappyPathScrape';
import { loadFixture } from '../_fixtures/loadFixture';

describe('channel-videos scrape', () => {
	it('scrapes happy-path fixture', () => {
		// arrange
		loadFixture('channel-videos');
		const el_card = document.querySelector('yt-lockup-view-model');
		expect(el_card).not.toBeNull();

		// act
		const result = scrapeChannelCard(el_card!);

		// assert
		assertHappyPathScrape(result);
	});

	it('returns multiple co-authors on a collab channel card', () => {
		// arrange
		loadFixture('channel-videos', 'multi-author');
		const el_card = document.querySelector('yt-lockup-view-model');
		expect(el_card).not.toBeNull();
		expect(el_card!.querySelector('a[href*="/@"]')).toBeNull();

		// act
		const result = scrapeChannelCard(el_card!);

		// assert
		expect('reason' in result).toBe(false);
		if ('reason' in result) return;
		const aliases = [...new Set(result.authors.map((a) => a.alias))];
		expect(aliases.length).toBeGreaterThanOrEqual(2);
		expect(aliases).toEqual(expect.arrayContaining(['NatGeo', 'NatGeoAnimals']));
	});

	it('returns empty authors when multi-author ytInitialData has no aliases', () => {
		// arrange
		loadFixture('channel-videos', 'multi-author-missing-ytinitialdata');
		const el_card = document.querySelector('yt-lockup-view-model');
		expect(el_card).not.toBeNull();
		expect(el_card!.querySelector('a[href*="/@"]')).toBeNull();

		// act
		const result = scrapeChannelCard(el_card!);

		// assert
		expect('reason' in result).toBe(false);
		if ('reason' in result) return;
		expect(result.videoId).toBeTruthy();
		expect(result.videoTitle.trim().length).toBeGreaterThan(0);
		expect(result.authors).toEqual([]);
	});

	it('uses the channel header author when the card has no byline', () => {
		// arrange
		loadFixture('channel-videos', 'no-card-author');
		const el_card = document.querySelector('yt-lockup-view-model');
		expect(el_card).not.toBeNull();
		expect(el_card!.querySelector('a[href*="/@"]')).toBeNull();
		const el_firstRow = el_card!.querySelector('.ytContentMetadataViewModelMetadataRow');
		expect(el_firstRow).not.toBeNull();
		expect(el_firstRow!.querySelector('a[href*="/@"]')).toBeNull();
		expect(el_firstRow!.textContent).toMatch(/views/i);
		const headerName = document.querySelector('#page-header h1.dynamicTextViewModelH1')?.textContent?.trim();
		const headerMetadata = document
			.querySelector('#page-header .ytPageHeaderViewModelContentMetadata')
			?.textContent?.trim();

		// act
		const result = scrapeChannelCard(el_card!);

		// assert
		expect('reason' in result).toBe(false);
		if ('reason' in result) return;
		expect(result.videoId).toBe('cOs8soS_m-I');
		expect(result.videoTitle.trim().length).toBeGreaterThan(0);
		expect(result.authors).toEqual([{ alias: 'animalplanet', name: headerName }]);
		expect(result.authors[0]?.alias).not.toMatch(/views/i);
		expect(headerMetadata).toMatch(/@animalplanet\d/);
	});

	it('prefers the card byline when it differs from the header', () => {
		// arrange
		loadFixture('channel-videos', 'card-author-differs-from-header');
		const el_card = document.querySelector('yt-lockup-view-model');
		expect(el_card).not.toBeNull();
		const el_cardAuthor = el_card!.querySelector('a[href*="/@"]');
		expect(el_cardAuthor).not.toBeNull();

		// act
		const result = scrapeChannelCard(el_card!);

		// assert
		expect('reason' in result).toBe(false);
		if ('reason' in result) return;
		expect(result.videoId).toBe('cOs8soS_m-I');
		expect(result.videoTitle.trim().length).toBeGreaterThan(0);
		expect(result.authors).toEqual([{ alias: 'wildlifehub', name: 'Wildlife Hub' }]);
		expect(result.authors[0]?.alias).not.toBe('animalplanet');
		expect(result.authors[0]?.name).not.toBe('Animal Planet');
	});

	it('returns empty authors when the card byline and header both miss', () => {
		// arrange
		loadFixture('channel-videos', 'no-card-author-missing-header');
		const el_card = document.querySelector('yt-lockup-view-model');
		expect(el_card).not.toBeNull();
		expect(el_card!.querySelector('a[href*="/@"]')).toBeNull();

		// act
		const result = scrapeChannelCard(el_card!);

		// assert
		expect('reason' in result).toBe(false);
		if ('reason' in result) return;
		expect(result.videoId).toBe('cOs8soS_m-I');
		expect(result.videoTitle.trim().length).toBeGreaterThan(0);
		expect(result.authors).toEqual([]);
	});
});
