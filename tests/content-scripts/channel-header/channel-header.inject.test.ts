import { beforeEach, describe, expect, it } from 'vitest';
import { injectChannelHeaderAuthor } from '@/content-scripts/surfaces/channel-header/inject.channelHeader';
import { loadFixture } from '../_fixtures/loadFixture';
import { flushAsyncRender } from '../_helpers/flushAsyncRender';
import { installChromeStub } from '../_stubs/chrome.stub';

describe('channel-header inject', () => {
	beforeEach(() => {
		installChromeStub();
	});

	it('shows the header rating when storage returns an average', async () => {
		// arrange
		loadFixture('channel-videos', 'no-card-author');
		const el_header = document.querySelector('#page-header');
		expect(el_header).not.toBeNull();

		// act
		injectChannelHeaderAuthor();
		await flushAsyncRender();

		// assert
		const el_widget = el_header!.querySelector('.header-author-rating-root');
		expect(el_widget).not.toBeNull();
		expect(el_widget!.querySelector('.author-rating')).not.toBeNull();
	});

	it('hides the header rating when storage returns no average', async () => {
		// arrange
		installChromeStub({ storedAverageAliases: [] });
		loadFixture('channel-videos', 'no-card-author');
		const el_header = document.querySelector('#page-header');
		expect(el_header).not.toBeNull();

		// act
		injectChannelHeaderAuthor();
		await flushAsyncRender();

		// assert
		const el_widget = el_header!.querySelector('.header-author-rating-root');
		expect(el_widget).not.toBeNull();
		expect(el_widget!.querySelector('.author-rating')).toBeNull();
	});
});
