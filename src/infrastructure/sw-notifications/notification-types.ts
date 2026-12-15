import type { AuthorReview, VideoReview } from '@/infrastructure/storage';

export const SERVICE_WORKER_NOTIFICATION_TYPES = {
	AUTHOR_REVIEW_CHANGED: 'authorReviewChanged',
	VIDEO_REVIEW_CHANGED: 'videoReviewChanged'
} as const;

export interface AuthorReviewChangedPayload {
	entity: AuthorReview | null;
	authorAlias: string;
}

export interface VideoReviewChangedPayload {
	entity: VideoReview | null;
	videoId: string;
}
