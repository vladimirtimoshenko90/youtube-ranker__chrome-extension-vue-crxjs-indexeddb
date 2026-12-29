import { describe, expect, it, vi } from 'vitest';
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

	it('returns the configured export envelope', async () => {
		// arrange
		const envelope = {
			dbVersion: 1,
			exportedAt: 9,
			_summary: { authorCount: 0, videoCount: 0 },
			stores: { authorReviews: [], videoReviews: [] }
		};
		installPageChromeStub({ exportEnvelope: envelope });

		// act
		const exported = await chrome.runtime.sendMessage({ action: 'exportData' });

		// assert
		expect(exported).toEqual(envelope);
	});

	it('returns the configured import result and reports the payload', async () => {
		// arrange
		const onImport = vi.fn();
		installPageChromeStub({
			importResult: { added: 1, updated: 2, skipped: 3, orphaned: 4 },
			onImport
		});

		// act
		const imported = await chrome.runtime.sendMessage({
			action: 'importData',
			params: { payload: { dbVersion: 1 } }
		});

		// assert
		expect(imported).toEqual({ added: 1, updated: 2, skipped: 3, orphaned: 4 });
		expect(onImport).toHaveBeenCalledWith({ dbVersion: 1 });
	});

	it('maps a configured import error to an error response', async () => {
		// arrange
		installPageChromeStub({
			importError: 'Cannot import file: dbVersion 2 is newer than the running database version 1'
		});

		// act
		const response = await chrome.runtime.sendMessage({
			action: 'importData',
			params: { payload: {} }
		});

		// assert
		expect(response).toEqual({
			error: 'Cannot import file: dbVersion 2 is newer than the running database version 1'
		});
	});
});
