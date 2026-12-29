import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	AuthorReviewsStorage,
	DB_CONFIG,
	dbManager,
	type AuthorReview,
	type VideoReview
} from '@/infrastructure/storage';

function createDbMock(authorReviews: AuthorReview[], videoReviews: VideoReview[]): IDBDatabase {
	let transaction: IDBTransaction;
	let completedRequests = 0;
	const expectedRequests = 2;

	const requestFor = <T>(result: T): IDBRequest<T> => {
		const request = {
			result,
			error: null,
			onsuccess: null,
			onerror: null
		} as unknown as IDBRequest<T>;

		queueMicrotask(() => {
			request.onsuccess?.call(request, new Event('success'));
			completedRequests += 1;
			if (completedRequests === expectedRequests) {
				transaction.oncomplete?.call(transaction, new Event('complete'));
			}
		});

		return request;
	};

	transaction = {
		oncomplete: null,
		onerror: null,
		onabort: null,
		error: null,
		objectStore: (storeName: string) => ({
			getAll: () => requestFor(storeName === 'authorReviews' ? authorReviews : videoReviews)
		})
	} as unknown as IDBTransaction;

	return {
		transaction: vi.fn(() => transaction)
	} as unknown as IDBDatabase;
}

describe('AuthorReviewsStorage export', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('includes human-readable record counts in the envelope summary', async () => {
		// arrange
		const authorReviews: AuthorReview[] = [
			{ alias: 'channel-one', name: 'Channel One', lastUpdated: 1, averageRating: 4, videoCount: 1 },
			{ alias: 'channel-two', name: 'Channel Two', lastUpdated: 2, averageRating: null, videoCount: 0 }
		];
		const videoReviews: VideoReview[] = [
			{
				id: 'video-one',
				title: 'Video One',
				rating: 4,
				skipped: false,
				comment: '',
				lastUpdated: 3,
				authorAliases: ['channel-one']
			}
		];
		const db = createDbMock(authorReviews, videoReviews);
		vi.spyOn(dbManager, 'getDB').mockResolvedValue(db);
		vi.spyOn(Date, 'now').mockReturnValue(1234);
		const storage = new AuthorReviewsStorage();

		// act
		const envelope = await storage.exportAll();

		// assert
		expect(envelope).toEqual({
			dbVersion: DB_CONFIG.version,
			exportedAt: 1234,
			_summary: { authorCount: 2, videoCount: 1 },
			stores: { authorReviews, videoReviews }
		});
	});

	it('reports zero records for an empty export', async () => {
		// arrange
		const db = createDbMock([], []);
		vi.spyOn(dbManager, 'getDB').mockResolvedValue(db);
		const storage = new AuthorReviewsStorage();

		// act
		const envelope = await storage.exportAll();

		// assert
		expect(envelope._summary).toEqual({ authorCount: 0, videoCount: 0 });
		expect(envelope.exportedAt).toEqual(expect.any(Number));
	});

	it('ignores the informational summary when importing', async () => {
		// arrange
		const db = createDbMock([], []);
		vi.spyOn(dbManager, 'getDB').mockResolvedValue(db);
		const storage = new AuthorReviewsStorage();
		const payload = {
			dbVersion: DB_CONFIG.version,
			_summary: { authorCount: 'not a count', videoCount: -1 },
			stores: { authorReviews: [], videoReviews: [] }
		};

		// act
		const result = await storage.importData(payload);

		// assert
		expect(result).toEqual({ added: 0, updated: 0, skipped: 0, orphaned: 0 });
	});

	it('accepts older backups without the informational summary', async () => {
		// arrange
		const db = createDbMock([], []);
		vi.spyOn(dbManager, 'getDB').mockResolvedValue(db);
		const storage = new AuthorReviewsStorage();
		const payload = {
			dbVersion: DB_CONFIG.version,
			stores: { authorReviews: [], videoReviews: [] }
		};

		// act
		const result = await storage.importData(payload);

		// assert
		expect(result).toEqual({ added: 0, updated: 0, skipped: 0, orphaned: 0 });
	});
});
