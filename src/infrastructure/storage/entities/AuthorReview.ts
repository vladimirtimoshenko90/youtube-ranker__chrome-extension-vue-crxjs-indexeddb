/**
 * AuthorReview entity — author directory row (no nested reviews).
 */

export interface AuthorReview {
	id: string; // Primary key (YouTube channel UC…)
	name: string;
	alias: string | null;
	lastUpdated: number;
	averageRating: number | null;
	videoCount: number;
}
