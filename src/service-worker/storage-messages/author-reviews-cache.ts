import type { AuthorReview } from '../../infrastructure/storage';

/**
 * In-memory cache for author reviews to reduce database queries.
 * Keys are AuthorReview.id (YouTube channel UC…).
 * Caches promises to prevent duplicate DB queries when multiple concurrent requests hit the same key.
 */
class AuthorReviewsCache {
	private _cache = new Map<string, Promise<AuthorReview | null>>();

	/**
	 * Get author from cache
	 * Returns cached promise if available, or resolved promise with null if not cached
	 */
	get(authorId: string): Promise<AuthorReview | null> {
		return this._cache.get(authorId) ?? Promise.resolve(null);
	}

	/**
	 * Get author from cache or fetch using callback if not cached
	 * Caches the promise to ensure concurrent calls share the same DB query
	 * Clears cache on rejection to allow retry on next call
	 */
	getOrAdd(authorId: string, getData: () => Promise<AuthorReview | null>): Promise<AuthorReview | null> {
		const cached = this._cache.get(authorId);
		if (cached) {
			return cached;
		}

		const promise = getData().catch((error) => {
			// On error, remove from cache to allow retry
			this._cache.delete(authorId);
			throw error;
		});
		this._cache.set(authorId, promise);

		return promise;
	}

	/**
	 * Upsert author in cache
	 * Stores a resolved value as a cached promise
	 */
	upsert(authorId: string, author: AuthorReview | null): void {
		this._cache.set(authorId, Promise.resolve(author));
	}

	/**
	 * Remove author from cache
	 */
	remove(authorId: string): void {
		this._cache.delete(authorId);
	}
}

/**
 * Singleton cache instance
 */
export const authorReviewsCache = new AuthorReviewsCache();
