import type { AuthorReview } from '../../infrastructure/storage';

/**
 * In-memory cache for author reviews to reduce database queries.
 * Keys are AuthorReview.alias (YouTube handle, no leading @).
 * Caches promises to prevent duplicate DB queries when multiple concurrent requests hit the same key.
 */
class AuthorReviewsCache {
	private _cache = new Map<string, Promise<AuthorReview | null>>();

	/**
	 * Get author from cache
	 * Returns cached promise if available, or resolved promise with null if not cached
	 */
	get(alias: string): Promise<AuthorReview | null> {
		return this._cache.get(alias) ?? Promise.resolve(null);
	}

	/**
	 * Get author from cache or fetch using callback if not cached
	 * Caches the promise to ensure concurrent calls share the same DB query
	 * Clears cache on rejection to allow retry on next call
	 */
	getOrAdd(alias: string, getData: () => Promise<AuthorReview | null>): Promise<AuthorReview | null> {
		const cached = this._cache.get(alias);
		if (cached) {
			return cached;
		}

		const promise = getData().catch((error) => {
			// On error, remove from cache to allow retry
			this._cache.delete(alias);
			throw error;
		});
		this._cache.set(alias, promise);

		return promise;
	}

	/**
	 * Upsert author in cache
	 * Stores a resolved value as a cached promise
	 */
	upsert(alias: string, author: AuthorReview | null): void {
		this._cache.set(alias, Promise.resolve(author));
	}

	/**
	 * Remove author from cache
	 */
	remove(alias: string): void {
		this._cache.delete(alias);
	}

	/**
	 * Clear cached authors after a bulk storage update.
	 */
	clear(): void {
		this._cache.clear();
	}
}

/**
 * Singleton cache instance
 */
export const authorReviewsCache = new AuthorReviewsCache();
