import { describe, expect, it } from 'vitest';
import { loadFixture } from '../_fixtures/loadFixture';

describe('playlist fixture', () => {
	it('loads the happy-path lockup on the playlist URL', () => {
		// arrange
		loadFixture('playlist');

		// act
		const el_titleLink = document.querySelector('yt-lockup-view-model a.ytLockupMetadataViewModelTitle');
		const el_thumbnail = document.querySelector('yt-lockup-view-model yt-thumbnail-view-model');

		// assert
		expect(window.location.pathname).toBe('/playlist');
		expect(window.location.search).toContain('list=');
		expect(el_titleLink).not.toBeNull();
		expect(el_titleLink!.textContent?.trim().length).toBeGreaterThan(0);
		expect(el_thumbnail).not.toBeNull();
	});
});
