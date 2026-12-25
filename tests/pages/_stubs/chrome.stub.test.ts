import { describe, expect, it } from 'vitest';
import { installPageChromeStub } from './chrome.stub';

describe('page chrome stub', () => {
	it('returns configured author and video payloads', async () => {
		// arrange
		const skipOnlyAuthor = {
			alias: 'quiet-channel',
			name: 'Quiet Channel',
			lastUpdated: 2,
			averageRating: null,
			videoCount: 1
		};
		const video = {
			id: 'video-1',
			title: 'A reviewed video',
			rating: null,
			skipped: true,
			comment: '',
			lastUpdated: 3,
			authorAliases: [skipOnlyAuthor.alias]
		};
		installPageChromeStub({
			authors: [skipOnlyAuthor],
			videosByAuthor: { [skipOnlyAuthor.alias]: [video] }
		});

		// act
		const authors = await chrome.runtime.sendMessage({ action: 'listAuthors' });
		const author = await chrome.runtime.sendMessage({
			action: 'getAuthor',
			params: { alias: skipOnlyAuthor.alias }
		});
		const videos = await chrome.runtime.sendMessage({
			action: 'getVideosByAuthor',
			params: { alias: skipOnlyAuthor.alias }
		});

		// assert
		expect(authors).toEqual([skipOnlyAuthor]);
		expect(author).toEqual(skipOnlyAuthor);
		expect(videos).toEqual([video]);
	});
});
