import type { AuthorReview } from './entities/AuthorReview';
import type { VideoReview } from './entities/VideoReview';
import { dbManager } from './db/dbManager';

/** Scraped author payload passed into rate/skip upserts. */
export interface AuthorInput {
	id: string;
	name: string;
	alias?: string | null;
}

/** Video fields for rate/skip (authorIds applied from authors[]). */
export interface VideoReviewInput {
	id: string;
	title: string;
	rating: number | null;
	skipped: boolean;
	comment: string;
}

/** Side effects from deleteAuthor that callers may need to broadcast. */
export interface DeleteAuthorResult {
	removedVideoIds: string[];
}

/**
 * Provides storage operations for AuthorReview + VideoReview records in IndexedDB
 */
export class AuthorReviewsStorage {
	private authorStoreName = 'authorReviews';
	private videoStoreName = 'videoReviews';

	/**
	 * Get all author reviews
	 */
	async getAllAuthors(): Promise<AuthorReview[]> {
		const db = await dbManager.getDB();
		return this.requestToPromise(db.transaction([this.authorStoreName], 'readonly').objectStore(this.authorStoreName).getAll());
	}

	/**
	 * Get an author review by id
	 */
	async getAuthor(id: string): Promise<AuthorReview | null> {
		const db = await dbManager.getDB();
		const result = await this.requestToPromise<AuthorReview | undefined>(
			db.transaction([this.authorStoreName], 'readonly').objectStore(this.authorStoreName).get(id)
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
	async getVideosByAuthor(authorId: string): Promise<VideoReview[]> {
		const db = await dbManager.getDB();
		const videos = await this.requestToPromise<VideoReview[]>(
			db
				.transaction([this.videoStoreName], 'readonly')
				.objectStore(this.videoStoreName)
				.index('authorIds')
				.getAll(authorId)
		);
		return (videos || []).slice().sort((a, b) => b.lastUpdated - a.lastUpdated);
	}

	/**
	 * Upsert a video review (rate or skip) and protectively upsert linked authors,
	 * then recompute each author's averageRating and videoCount.
	 * Authors no longer listed on the video are refreshed, or deleted when orphaned.
	 */
	async upsertVideoReview(video: VideoReviewInput, authors: AuthorInput[]): Promise<void> {
		if (!authors.length) {
			throw new Error('upsertVideoReview requires at least one author');
		}

		const authorIds = authors.map((a) => a.id);
		const videoReview: VideoReview = {
			id: video.id,
			title: video.title,
			rating: video.skipped ? null : video.rating,
			skipped: video.skipped,
			comment: video.comment,
			lastUpdated: Date.now(),
			authorIds
		};

		const db = await dbManager.getDB();
		const tx = db.transaction([this.videoStoreName, this.authorStoreName], 'readwrite');
		const done = this.transactionDone(tx);
		const videoStore = tx.objectStore(this.videoStoreName);
		const authorStore = tx.objectStore(this.authorStoreName);

		const existingVideo = await this.requestToPromise<VideoReview | undefined>(videoStore.get(video.id));
		const previousAuthorIds = existingVideo ? [...existingVideo.authorIds] : [];

		await this.requestToPromise(videoStore.put(videoReview));

		for (const author of authors) {
			await this.protectiveUpsertAuthor(authorStore, author);
			await this.recomputeAuthorStats(videoStore, authorStore, author.id);
		}

		const droppedAuthorIds = previousAuthorIds.filter((id) => !authorIds.includes(id));
		for (const droppedId of droppedAuthorIds) {
			const remaining = await this.requestToPromise<VideoReview[]>(
				videoStore.index('authorIds').getAll(droppedId)
			);
			if (!remaining.length) {
				await this.requestToPromise(authorStore.delete(droppedId));
			} else {
				await this.recomputeAuthorStats(videoStore, authorStore, droppedId);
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

		const authorIds = [...existing.authorIds];
		await this.requestToPromise(videoStore.delete(videoId));

		for (const authorId of authorIds) {
			const remaining = await this.requestToPromise<VideoReview[]>(
				videoStore.index('authorIds').getAll(authorId)
			);
			if (!remaining.length) {
				await this.requestToPromise(authorStore.delete(authorId));
			} else {
				await this.recomputeAuthorStats(videoStore, authorStore, authorId);
			}
		}

		await done;
	}

	/**
	 * Collab-safe author delete: remove sole-owned videos; strip author from shared videos
	 * and refresh remaining co-authors; then delete the AuthorReview.
	 */
	async deleteAuthor(authorId: string): Promise<DeleteAuthorResult> {
		const db = await dbManager.getDB();
		const tx = db.transaction([this.videoStoreName, this.authorStoreName], 'readwrite');
		const done = this.transactionDone(tx);
		const videoStore = tx.objectStore(this.videoStoreName);
		const authorStore = tx.objectStore(this.authorStoreName);

		const existingAuthor = await this.requestToPromise<AuthorReview | undefined>(authorStore.get(authorId));
		if (!existingAuthor) {
			throw new Error(`Author not found: ${authorId}`);
		}

		const linkedVideos = await this.requestToPromise<VideoReview[]>(
			videoStore.index('authorIds').getAll(authorId)
		);
		const removedVideoIds: string[] = [];
		const coAuthorsToRefresh = new Set<string>();

		for (const video of linkedVideos) {
			const onlyThisAuthor = video.authorIds.length === 1 && video.authorIds[0] === authorId;
			if (onlyThisAuthor) {
				await this.requestToPromise(videoStore.delete(video.id));
				removedVideoIds.push(video.id);
			} else {
				const nextAuthorIds = video.authorIds.filter((id) => id !== authorId);
				const updated: VideoReview = { ...video, authorIds: nextAuthorIds };
				await this.requestToPromise(videoStore.put(updated));
				for (const coAuthorId of nextAuthorIds) {
					coAuthorsToRefresh.add(coAuthorId);
				}
			}
		}

		for (const coAuthorId of coAuthorsToRefresh) {
			await this.recomputeAuthorStats(videoStore, authorStore, coAuthorId);
		}

		await this.requestToPromise(authorStore.delete(authorId));
		await done;

		return { removedVideoIds };
	}

	private async protectiveUpsertAuthor(
		authorStore: IDBObjectStore,
		author: AuthorInput
	): Promise<void> {
		const existing = await this.requestToPromise<AuthorReview | undefined>(authorStore.get(author.id));
		const alias = author.alias ?? null;

		if (!existing) {
			const created: AuthorReview = {
				id: author.id,
				name: author.name,
				alias,
				lastUpdated: Date.now(),
				averageRating: null,
				videoCount: 0
			};
			await this.requestToPromise(authorStore.put(created));
			return;
		}

		const refreshed: AuthorReview = {
			...existing,
			name: author.name,
			alias,
			lastUpdated: Date.now()
		};
		await this.requestToPromise(authorStore.put(refreshed));
	}

	private async recomputeAuthorStats(
		videoStore: IDBObjectStore,
		authorStore: IDBObjectStore,
		authorId: string
	): Promise<void> {
		const author = await this.requestToPromise<AuthorReview | undefined>(authorStore.get(authorId));
		if (!author) {
			return;
		}

		const videos = await this.requestToPromise<VideoReview[]>(
			videoStore.index('authorIds').getAll(authorId)
		);
		const videoCount = videos.length;
		const numericRatings = videos
			.filter((v) => !v.skipped && v.rating != null)
			.map((v) => v.rating as number);
		const averageRating =
			numericRatings.length === 0
				? null
				: numericRatings.reduce((sum, r) => sum + r, 0) / numericRatings.length;

		const updated: AuthorReview = {
			...author,
			videoCount,
			averageRating,
			lastUpdated: Date.now()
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
