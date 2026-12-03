import type { AuthorInput, AuthorReview, VideoReview, VideoReviewInput } from './storage';
import { OTHER_MESSAGE_ACTIONS } from '@/service-worker/other-messages/registerOtherMessageHandlers';
import { STORAGE_MESSAGE_ACTIONS } from '@/service-worker/storage-messages/registerStorageMessageHandlers';

export const serviceWorkerClient = {
	listAuthors(): Promise<AuthorReview[]> {
		return chrome.runtime.sendMessage({
			action: STORAGE_MESSAGE_ACTIONS.LIST_AUTHORS
		});
	},

	getAuthor(authorId: string): Promise<AuthorReview | null> {
		return chrome.runtime.sendMessage({
			action: STORAGE_MESSAGE_ACTIONS.GET_AUTHOR,
			params: { authorId }
		});
	},

	getAuthorByName(authorName: string): Promise<AuthorReview | null> {
		return chrome.runtime.sendMessage({
			action: STORAGE_MESSAGE_ACTIONS.GET_AUTHOR_BY_NAME,
			params: { authorName }
		});
	},

	getVideo(videoId: string): Promise<VideoReview | null> {
		return chrome.runtime.sendMessage({
			action: STORAGE_MESSAGE_ACTIONS.GET_VIDEO,
			params: { videoId }
		});
	},

	getVideosByAuthor(authorId: string): Promise<VideoReview[]> {
		return chrome.runtime.sendMessage({
			action: STORAGE_MESSAGE_ACTIONS.GET_VIDEOS_BY_AUTHOR,
			params: { authorId }
		});
	},

	deleteAuthor(authorId: string): Promise<void> {
		return chrome.runtime.sendMessage({
			action: STORAGE_MESSAGE_ACTIONS.DELETE_AUTHOR,
			params: { authorId }
		});
	},

	rateVideo(video: VideoReviewInput, authors: AuthorInput[]): Promise<void> {
		return chrome.runtime.sendMessage({
			action: STORAGE_MESSAGE_ACTIONS.RATE_VIDEO,
			params: { video, authors }
		});
	},

	deleteVideoReview(videoId: string): Promise<void> {
		return chrome.runtime.sendMessage({
			action: STORAGE_MESSAGE_ACTIONS.DELETE_VIDEO_REVIEW,
			params: { videoId }
		});
	},

	openAuthorOverview(authorId: string): Promise<void> {
		return chrome.runtime.sendMessage({
			action: OTHER_MESSAGE_ACTIONS.OPEN_AUTHOR_OVERVIEW,
			params: { authorId }
		});
	}
};
