/**
 * AuthorReview entity — author directory row (no nested reviews).
 */

export interface AuthorReview {
	alias: string; // Primary key (YouTube handle, no leading @)
	name: string;
	lastUpdated: number;
	averageRating: number | null;
	videoCount: number;
}
