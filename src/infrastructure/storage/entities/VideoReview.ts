/**
 * VideoReview entity — rating source of truth, linked to 1..N authors.
 */

export interface VideoReview {
	id: string; // Primary key (YouTube video id)
	title: string;
	rating: number | null; // 0.1–5 in 0.1 steps; null when skipped
	skipped: boolean;
	comment: string;
	lastUpdated: number;
	authorAliases: string[];
}
