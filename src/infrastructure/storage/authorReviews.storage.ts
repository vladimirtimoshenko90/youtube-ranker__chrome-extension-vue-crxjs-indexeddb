import type { AuthorReview } from './entities/AuthorReview';
import type { VideoReview } from './entities/VideoReview';
import { dbManager } from './db/dbManager';
import { DB_CONFIG } from './db/dbConfig';

/** Write/result shapes for rate, skip, and deleteAuthor. */
export type AuthorReviewInput = Pick<AuthorReview, 'alias' | 'name'>;
export type VideoReviewInput = Pick<VideoReview, 'id' | 'title' | 'rating' | 'skipped' | 'comment'>;
export interface DeleteAuthorResult {
	removedVideoIds: string[];
}
export interface DataExportEnvelope {
	formatVersion: 1;
	dbVersion: number;
	exportedAt: number;
	stores: {
		authorReviews: AuthorReview[];
		videoReviews: VideoReview[];
	};
}

/**
 * Provides storage operations for AuthorReview + VideoReview records in IndexedDB
 */
export class AuthorReviewsStorage {
	private authorStoreName = 'authorReviews';
	private videoStoreName = 'videoReviews';

	/**
	 * Export every review record in a versioned envelope.
	 */
	async exportAll(): Promise<DataExportEnvelope> {
		const db = await dbManager.getDB();
		const tx = db.transaction([this.authorStoreName, this.videoStoreName], 'readonly');
		const done = this.transactionDone(tx);

		const [authorReviews, videoReviews] = await Promise.all([
			this.requestToPromise<AuthorReview[]>(tx.objectStore(this.authorStoreName).getAll()),
			this.requestToPromise<VideoReview[]>(tx.objectStore(this.videoStoreName).getAll())
		]);
		await done;

		return {
			formatVersion: 1,
			dbVersion: DB_CONFIG.version,
			exportedAt: Date.now(),
			stores: {
				authorReviews,
				videoReviews
			}
		};
	}

	/**
	 * Get all author reviews
	 */
	async getAllAuthors(): Promise<AuthorReview[]> {
		const db = await dbManager.getDB();
		return this.requestToPromise(
			db.transaction([this.authorStoreName], 'readonly').objectStore(this.authorStoreName).getAll()
		);
	}

	/**
	 * Get an author review by alias
	 */
	async getAuthor(alias: string): Promise<AuthorReview | null> {
		const db = await dbManager.getDB();
		const result = await this.requestToPromise<AuthorReview | undefined>(
			db.transaction([this.authorStoreName], 'readonly').objectStore(this.authorStoreName).get(alias)
		);
		return result ?? null;
	}

	/**
	 * Get an author review by name
	 */
	async getAuthorByName(name: string): Promise<AuthorReview | null> {
		const db = await dbManager.getDB();
		const result = await this.requestToPromise<AuthorReview | undefined>(
			db.transaction([this.authorStoreName], 'readonly').objectStore(this.authorStoreName).index('name').get(name)
		);
		return result ?? null;
	}

	/**
	 * Get a video review by id
	 */
	async getVideo(id: string): Promise<VideoReview | null> {
		const db = await dbManager.getDB();
		const result = await this.requestToPromise<VideoReview | undefined>(
			db.transaction([this.videoStoreName], 'readonly').objectStore(this.videoStoreName).get(id)
		);
		return result ?? null;
	}

	/**
	 * Get video reviews linked to an author, newest lastUpdated first
	 */
	async getVideosByAuthor(alias: string): Promise<VideoReview[]> {
		const db = await dbManager.getDB();
		const videos = await this.requestToPromise<VideoReview[]>(
			db
				.transaction([this.videoStoreName], 'readonly')
				.objectStore(this.videoStoreName)
				.index('authorAliases')
				.getAll(alias)
		);
		return (videos || []).slice().sort((a, b) => b.lastUpdated - a.lastUpdated);
	}

	/**
	 * Upsert a video review (rate or skip) and protectively upsert linked authors,
	 * then recompute each author's averageRating and videoCount.
	 * Authors no longer listed on the video are refreshed, or deleted when orphaned.
	 */
	async upsertVideoReview(video: VideoReviewInput, authors: AuthorReviewInput[]): Promise<void> {
		if (!authors.length) {
			throw new Error('upsertVideoReview requires at least one author');
		}

		const authorAliases = authors.map((a) => a.alias);
		const videoReview: VideoReview = {
			id: video.id,
			title: video.title,
			rating: video.skipped ? null : video.rating,
			skipped: video.skipped,
			comment: video.comment,
			lastUpdated: Date.now(),
			authorAliases
		};

		const db = await dbManager.getDB();
		const tx = db.transaction([this.videoStoreName, this.authorStoreName], 'readwrite');
		const done = this.transactionDone(tx);
		const videoStore = tx.objectStore(this.videoStoreName);
		const authorStore = tx.objectStore(this.authorStoreName);

		const existingVideo = await this.requestToPromise<VideoReview | undefined>(videoStore.get(video.id));
		const previousAuthorAliases = existingVideo ? [...existingVideo.authorAliases] : [];

		await this.requestToPromise(videoStore.put(videoReview));

		for (const author of authors) {
			await this.protectiveUpsertAuthor(authorStore, author);
			await this.recomputeAuthorStats(videoStore, authorStore, author.alias);
		}

		const droppedAuthorAliases = previousAuthorAliases.filter((a) => !authorAliases.includes(a));
		for (const droppedAlias of droppedAuthorAliases) {
			const remaining = await this.requestToPromise<VideoReview[]>(
				videoStore.index('authorAliases').getAll(droppedAlias)
			);
			if (!remaining.length) {
				await this.requestToPromise(authorStore.delete(droppedAlias));
			} else {
				await this.recomputeAuthorStats(videoStore, authorStore, droppedAlias);
			}
		}

		await done;
	}

	/**
	 * Delete a video review and refresh (or remove) linked authors
	 */
	async deleteVideoReview(videoId: string): Promise<void> {
		const db = await dbManager.getDB();
		const tx = db.transaction([this.videoStoreName, this.authorStoreName], 'readwrite');
		const done = this.transactionDone(tx);
		const videoStore = tx.objectStore(this.videoStoreName);
		const authorStore = tx.objectStore(this.authorStoreName);

		const existing = await this.requestToPromise<VideoReview | undefined>(videoStore.get(videoId));
		if (!existing) {
			throw new Error(`Video not found: ${videoId}`);
		}

		const authorAliases = [...existing.authorAliases];
		await this.requestToPromise(videoStore.delete(videoId));

		for (const alias of authorAliases) {
			const remaining = await this.requestToPromise<VideoReview[]>(
				videoStore.index('authorAliases').getAll(alias)
			);
			if (!remaining.length) {
				await this.requestToPromise(authorStore.delete(alias));
			} else {
				await this.recomputeAuthorStats(videoStore, authorStore, alias);
			}
		}

		await done;
	}

	/**
	 * Collab-safe author delete: remove sole-owned videos only; shared/multi-author
	 * videos are left untouched (no unlink, no co-author recompute); then delete
	 * the AuthorReview (design §1d).
	 */
	async deleteAuthor(alias: string): Promise<DeleteAuthorResult> {
		const db = await dbManager.getDB();
		const tx = db.transaction([this.videoStoreName, this.authorStoreName], 'readwrite');
		const done = this.transactionDone(tx);
		const videoStore = tx.objectStore(this.videoStoreName);
		const authorStore = tx.objectStore(this.authorStoreName);

		const existingAuthor = await this.requestToPromise<AuthorReview | undefined>(authorStore.get(alias));
		if (!existingAuthor) {
			throw new Error(`Author not found: ${alias}`);
		}

		const linkedVideos = await this.requestToPromise<VideoReview[]>(
			videoStore.index('authorAliases').getAll(alias)
		);
		const removedVideoIds: string[] = [];

		for (const video of linkedVideos) {
			const onlyThisAuthor = video.authorAliases.length === 1 && video.authorAliases[0] === alias;
			if (onlyThisAuthor) {
				await this.requestToPromise(videoStore.delete(video.id));
				removedVideoIds.push(video.id);
			}
			// Shared/multi-author videos stay unchanged — co-author denorms untouched.
		}

		await this.requestToPromise(authorStore.delete(alias));
		await done;

		return { removedVideoIds };
	}

	private async protectiveUpsertAuthor(authorStore: IDBObjectStore, author: AuthorReviewInput): Promise<void> {
		const existing = await this.requestToPromise<AuthorReview | undefined>(authorStore.get(author.alias));

		if (!existing) {
			const created: AuthorReview = {
				alias: author.alias,
				name: author.name,
				// "Unset" placeholder — recomputeAuthorStats derives the real value.
				lastUpdated: -1,
				averageRating: null,
				videoCount: 0
			};
			await this.requestToPromise(authorStore.put(created));
		} else {
			const refreshed: AuthorReview = {
				...existing,
				name: author.name
			};
			await this.requestToPromise(authorStore.put(refreshed));
		}
	}

	private async recomputeAuthorStats(
		videoStore: IDBObjectStore,
		authorStore: IDBObjectStore,
		alias: string
	): Promise<void> {
		const author = await this.requestToPromise<AuthorReview | undefined>(authorStore.get(alias));
		if (!author) {
			return;
		}

		const videos = await this.requestToPromise<VideoReview[]>(videoStore.index('authorAliases').getAll(alias));
		const videoCount = videos.length;
		const numericRatings = videos.filter((v) => !v.skipped && v.rating != null).map((v) => v.rating as number);
		const averageRating =
			numericRatings.length === 0 ? null : numericRatings.reduce((sum, r) => sum + r, 0) / numericRatings.length;
		// Derived: newest lastUpdated among linked videos (kept as-is when none remain).
		const lastUpdated = videos.length ? Math.max(...videos.map((v) => v.lastUpdated)) : author.lastUpdated;

		const updated: AuthorReview = {
			...author,
			videoCount,
			averageRating,
			lastUpdated
		};
		await this.requestToPromise(authorStore.put(updated));
	}

	private requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
		return new Promise((resolve, reject) => {
			request.onerror = () => {
				reject(request.error ?? new Error('IndexedDB request failed'));
			};
			request.onsuccess = () => {
				resolve(request.result);
			};
		});
	}

	private transactionDone(tx: IDBTransaction): Promise<void> {
		return new Promise((resolve, reject) => {
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed'));
			tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted'));
		});
	}
}

// Export singleton instance
export const authorReviewsStorage = new AuthorReviewsStorage();
