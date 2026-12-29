import type { AuthorReviewInput, AuthorReview, DataExportEnvelope, VideoReview, VideoReviewInput } from './storage';
import { OTHER_MESSAGE_ACTIONS } from '@/service-worker/other-messages/registerOtherMessageHandlers';
import { STORAGE_MESSAGE_ACTIONS } from '@/service-worker/storage-messages/registerStorageMessageHandlers';

export const serviceWorkerClient = {
	listAuthors(): Promise<AuthorReview[]> {
		return chrome.runtime.sendMessage({
			action: STORAGE_MESSAGE_ACTIONS.LIST_AUTHORS
		});
	},

	getAuthor(alias: string): Promise<AuthorReview | null> {
		return chrome.runtime.sendMessage({
			action: STORAGE_MESSAGE_ACTIONS.GET_AUTHOR,
			params: { alias }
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

	getVideosByAuthor(alias: string): Promise<VideoReview[]> {
		return chrome.runtime.sendMessage({
			action: STORAGE_MESSAGE_ACTIONS.GET_VIDEOS_BY_AUTHOR,
			params: { alias }
		});
	},

	deleteAuthor(alias: string): Promise<void> {
		return chrome.runtime.sendMessage({
			action: STORAGE_MESSAGE_ACTIONS.DELETE_AUTHOR,
			params: { alias }
		});
	},

	rateVideo(video: VideoReviewInput, authors: AuthorReviewInput[]): Promise<void> {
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

	exportData(): Promise<DataExportEnvelope> {
		return chrome.runtime.sendMessage({
			action: STORAGE_MESSAGE_ACTIONS.EXPORT_DATA
		});
	},

	openAuthorOverview(alias: string): Promise<void> {
		return chrome.runtime.sendMessage({
			action: OTHER_MESSAGE_ACTIONS.OPEN_AUTHOR_OVERVIEW,
			params: { alias }
		});
	}
};
