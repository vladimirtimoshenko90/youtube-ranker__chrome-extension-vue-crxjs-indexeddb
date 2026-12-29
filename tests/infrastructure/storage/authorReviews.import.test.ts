import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	AuthorReviewsStorage,
	DB_CONFIG,
	dbManager,
	type AuthorReview,
	type VideoReview
} from '@/infrastructure/storage';

type StoreName = 'authorReviews' | 'videoReviews';

function createFakeDb(initial: { authorReviews?: AuthorReview[]; videoReviews?: VideoReview[] } = {}) {
	const data: Record<StoreName, Map<string, AuthorReview | VideoReview>> = {
		authorReviews: new Map((initial.authorReviews ?? []).map((record) => [record.alias, structuredClone(record)])),
		videoReviews: new Map((initial.videoReviews ?? []).map((record) => [record.id, structuredClone(record)]))
	};

	const request = <T>(run: () => T): IDBRequest<T> => {
		const req = {} as IDBRequest<T>;
		queueMicrotask(() => {
			Object.assign(req, { result: run() });
			req.onsuccess?.call(req, new Event('success'));
		});
		return req;
	};

	const keyOf = (name: StoreName, record: AuthorReview | VideoReview) =>
		name === 'authorReviews' ? (record as AuthorReview).alias : (record as VideoReview).id;

	const storeFor = (name: StoreName) => {
		const map = data[name];
		return {
			getAll: () => request(() => [...map.values()].map((record) => structuredClone(record))),
			get: (key: string) => request(() => (map.get(key) ? structuredClone(map.get(key)) : undefined)),
			put: (record: AuthorReview | VideoReview) =>
				request(() => {
					map.set(keyOf(name, record), structuredClone(record));
					return keyOf(name, record);
				}),
			delete: (key: string) =>
				request(() => {
					map.delete(key);
					return undefined;
				}),
			index: () => ({
				getAll: (alias: string) =>
					request(() =>
						[...map.values()]
							.filter((record) => (record as VideoReview).authorAliases?.includes(alias))
							.map((record) => structuredClone(record))
					)
			})
		};
	};

	const db = {
		transaction: vi.fn(() => {
			const tx = {
				error: null,
				oncomplete: null as (() => void) | null,
				onerror: null,
				onabort: null,
				objectStore: (name: StoreName) => storeFor(name)
			};
			setTimeout(() => tx.oncomplete?.(), 0);
			return tx;
		})
	} as unknown as IDBDatabase;

	return { db, data };
}

const fileAuthor = (alias: string, name = alias.toUpperCase()): AuthorReview => ({
	alias,
	name,
	lastUpdated: 1,
	averageRating: null,
	videoCount: 0
});

const fileVideo = (overrides: Partial<VideoReview> & Pick<VideoReview, 'id' | 'authorAliases'>): VideoReview => ({
	title: `Title ${overrides.id}`,
	rating: 4,
	skipped: false,
	comment: '',
	lastUpdated: 10,
	...overrides
});

describe('AuthorReviewsStorage import', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('keeps a video with a partly unresolvable author list using only the resolvable authors', async () => {
		// arrange
		const { db, data } = createFakeDb();
		vi.spyOn(dbManager, 'getDB').mockResolvedValue(db);
		const storage = new AuthorReviewsStorage();
		const payload = {
			dbVersion: DB_CONFIG.version,
			stores: {
				authorReviews: [fileAuthor('alpha')],
				videoReviews: [fileVideo({ id: 'video-1', authorAliases: ['alpha', 'ghost'] })]
			}
		};

		// act
		const result = await storage.importData(payload);

		// assert
		expect(result).toEqual({ added: 1, updated: 0, skipped: 0, orphaned: 0 });
		expect((data.videoReviews.get('video-1') as VideoReview).authorAliases).toEqual(['alpha']);
		expect((data.videoReviews.get('video-1') as VideoReview).rating).toBe(4);
		expect((data.authorReviews.get('alpha') as AuthorReview).videoCount).toBe(1);
		expect(data.authorReviews.has('ghost')).toBe(false);
	});

	it('counts a video as orphaned only when none of its authors resolve', async () => {
		// arrange
		const { db, data } = createFakeDb();
		vi.spyOn(dbManager, 'getDB').mockResolvedValue(db);
		const storage = new AuthorReviewsStorage();
		const payload = {
			dbVersion: DB_CONFIG.version,
			stores: {
				authorReviews: [],
				videoReviews: [fileVideo({ id: 'video-1', authorAliases: ['ghost'] })]
			}
		};

		// act
		const result = await storage.importData(payload);

		// assert
		expect(result).toEqual({ added: 0, updated: 0, skipped: 0, orphaned: 1 });
		expect(data.videoReviews.has('video-1')).toBe(false);
	});

	it('keeps the local video when the file copy is not newer', async () => {
		// arrange
		const localVideo = fileVideo({ id: 'video-1', authorAliases: ['alpha'], rating: 2, lastUpdated: 50 });
		const localAuthor = { ...fileAuthor('alpha', 'Alpha'), lastUpdated: 50, videoCount: 1, averageRating: 2 };
		const { db, data } = createFakeDb({ authorReviews: [localAuthor], videoReviews: [localVideo] });
		vi.spyOn(dbManager, 'getDB').mockResolvedValue(db);
		const storage = new AuthorReviewsStorage();
		const payload = {
			dbVersion: DB_CONFIG.version,
			stores: {
				authorReviews: [fileAuthor('alpha')],
				videoReviews: [fileVideo({ id: 'video-1', authorAliases: ['alpha'], rating: 5, lastUpdated: 10 })]
			}
		};

		// act
		const result = await storage.importData(payload);

		// assert
		expect(result).toEqual({ added: 0, updated: 0, skipped: 1, orphaned: 0 });
		expect((data.videoReviews.get('video-1') as VideoReview).rating).toBe(2);
		expect((data.authorReviews.get('alpha') as AuthorReview).name).toBe('Alpha');
	});

	it('restores an export into an empty database and skips every record on reimport', async () => {
		// arrange
		const sourceVideos = [
			fileVideo({ id: 'video-a', authorAliases: ['alpha'], rating: 5, comment: 'note', lastUpdated: 10 }),
			fileVideo({ id: 'video-shared', authorAliases: ['alpha', 'beta'], rating: 3, lastUpdated: 20 }),
			fileVideo({ id: 'video-skipped', authorAliases: ['beta'], rating: null, skipped: true, lastUpdated: 30 })
		];
		const sourceAuthors = [
			{ ...fileAuthor('alpha', 'Alpha'), lastUpdated: 20, averageRating: 4, videoCount: 2 },
			{ ...fileAuthor('beta', 'Beta'), lastUpdated: 30, averageRating: 3, videoCount: 2 }
		];
		const source = createFakeDb({ authorReviews: sourceAuthors, videoReviews: sourceVideos });
		const target = createFakeDb();
		vi.spyOn(dbManager, 'getDB').mockResolvedValueOnce(source.db).mockResolvedValue(target.db);
		const storage = new AuthorReviewsStorage();
		const envelope = await storage.exportAll();
		const backup = JSON.parse(JSON.stringify(envelope)) as unknown;

		// act
		const result = await storage.importData(backup);
		const restoredVideos = [...target.data.videoReviews.values()].sort((a, b) =>
			(a as VideoReview).id.localeCompare((b as VideoReview).id)
		);
		const restoredAuthors = [...target.data.authorReviews.values()].sort((a, b) =>
			(a as AuthorReview).alias.localeCompare((b as AuthorReview).alias)
		);

		// assert
		expect(result).toEqual({ added: 3, updated: 0, skipped: 0, orphaned: 0 });
		expect(restoredVideos).toEqual(sourceVideos);
		expect(restoredAuthors).toEqual(sourceAuthors);

		// act
		const reimportResult = await storage.importData(backup);

		// assert
		expect(reimportResult).toEqual({ added: 0, updated: 0, skipped: 3, orphaned: 0 });
		expect([...target.data.videoReviews.values()]).toEqual(restoredVideos);
		expect([...target.data.authorReviews.values()]).toEqual(restoredAuthors);
	});

	it('merges an export into partial data without removing local-only or newer reviews', async () => {
		// arrange
		const fileVideos = [
			fileVideo({ id: 'video-newer-local', authorAliases: ['alpha'], rating: 5, lastUpdated: 10 }),
			fileVideo({ id: 'video-older-local', authorAliases: ['alpha'], rating: 4, lastUpdated: 50 }),
			fileVideo({ id: 'video-file-only', authorAliases: ['beta'], rating: 3, lastUpdated: 70 })
		];
		const source = createFakeDb({
			authorReviews: [fileAuthor('alpha', 'Alpha'), fileAuthor('beta', 'Beta')],
			videoReviews: fileVideos
		});
		const newerLocal = fileVideo({
			id: 'video-newer-local',
			authorAliases: ['alpha'],
			rating: 1,
			comment: 'keep me',
			lastUpdated: 100
		});
		const olderLocal = fileVideo({ id: 'video-older-local', authorAliases: ['alpha'], rating: 1, lastUpdated: 5 });
		const localOnly = fileVideo({ id: 'video-local-only', authorAliases: ['alpha'], rating: 2, lastUpdated: 60 });
		const target = createFakeDb({
			authorReviews: [fileAuthor('alpha', 'Local Alpha')],
			videoReviews: [newerLocal, olderLocal, localOnly]
		});
		vi.spyOn(dbManager, 'getDB').mockResolvedValueOnce(source.db).mockResolvedValue(target.db);
		const storage = new AuthorReviewsStorage();
		const backup = JSON.parse(JSON.stringify(await storage.exportAll())) as unknown;

		// act
		const result = await storage.importData(backup);

		// assert
		expect(result).toEqual({ added: 1, updated: 1, skipped: 1, orphaned: 0 });
		expect(target.data.videoReviews.get('video-newer-local')).toEqual(newerLocal);
		expect(target.data.videoReviews.get('video-older-local')).toEqual(fileVideos[1]);
		expect(target.data.videoReviews.get('video-local-only')).toEqual(localOnly);
		expect(target.data.videoReviews.get('video-file-only')).toEqual(fileVideos[2]);
		expect(target.data.videoReviews.size).toBe(4);
		expect((target.data.authorReviews.get('alpha') as AuthorReview).videoCount).toBe(3);
		expect((target.data.authorReviews.get('beta') as AuthorReview).videoCount).toBe(1);
	});

	it('rejects a payload whose stores are missing instead of reporting an empty import', async () => {
		// arrange
		const { db } = createFakeDb();
		vi.spyOn(dbManager, 'getDB').mockResolvedValue(db);
		const storage = new AuthorReviewsStorage();

		// act
		const act = storage.importData({ dbVersion: DB_CONFIG.version });

		// assert
		await expect(act).rejects.toThrow('stores.authorReviews and stores.videoReviews must be arrays');
		expect(db.transaction).not.toHaveBeenCalled();
	});
});
