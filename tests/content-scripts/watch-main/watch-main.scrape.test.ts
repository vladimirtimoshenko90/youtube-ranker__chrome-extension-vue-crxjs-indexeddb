import { describe, expect, it } from 'vitest';
import {
	isLivePath,
	isWatchMainCompatiblePath,
	isWatchMainPath
} from '@/content-scripts/surfaces/watch-main/path.watchMain';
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

	it('classifies only the exact classic watch path as watch-main', () => {
		// arrange
		const accepted = ['/watch'];
		const rejected = ['/watch/', '/live/i3XGxLxv_D8', '/results'];

		// act
		const acceptedPaths = accepted.map(isWatchMainPath);
		const rejectedPaths = rejected.map(isWatchMainPath);

		// assert
		expect(acceptedPaths).toEqual([true]);
		expect(rejectedPaths).toEqual([false, false, false]);
	});

	it('classifies exact single-segment live paths only', () => {
		// arrange
		const accepted = ['/live/i3XGxLxv_D8'];
		const rejected = ['/live', '/live/', '/live/i3XGxLxv_D8/extra', '/watch'];

		// act
		const acceptedPaths = accepted.map(isLivePath);
		const rejectedPaths = rejected.map(isLivePath);

		// assert
		expect(acceptedPaths).toEqual([true]);
		expect(rejectedPaths).toEqual([false, false, false, false]);
	});

	it('treats classic watch and live paths as watch-main compatible', () => {
		// arrange
		const accepted = ['/watch', '/live/i3XGxLxv_D8'];
		const rejected = ['/live', '/live/', '/live/i3XGxLxv_D8/extra', '/results', '/@animalplanet'];

		// act
		const acceptedPaths = accepted.map(isWatchMainCompatiblePath);
		const rejectedPaths = rejected.map(isWatchMainCompatiblePath);

		// assert
		expect(acceptedPaths).toEqual([true, true]);
		expect(rejectedPaths).toEqual([false, false, false, false, false]);
	});

	it('scrapes the video id from a live pathname ignoring the query string', () => {
		// arrange
		loadFixture('watch-main', 'happy-path', {
			url: 'https://www.youtube.com/live/i3XGxLxv_D8?t=7s'
		});

		// act
		const result = scrapeWatchMain();

		// assert
		expect('reason' in result).toBe(false);
		if ('reason' in result) return;
		expect(result.videoId).toBe('i3XGxLxv_D8');
		expect(result.videoTitle.trim().length).toBeGreaterThan(0);
		expect(result.authors).toEqual([expect.objectContaining({ alias: 'animalplanet' })]);
	});

	it('prefers the live pathname id over an incidental v parameter', () => {
		// arrange
		loadFixture('watch-main', 'happy-path', {
			url: 'https://www.youtube.com/live/i3XGxLxv_D8?v=other-video-id'
		});

		// act
		const result = scrapeWatchMain();

		// assert
		expect('reason' in result).toBe(false);
		if ('reason' in result) return;
		expect(result.videoId).toBe('i3XGxLxv_D8');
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
