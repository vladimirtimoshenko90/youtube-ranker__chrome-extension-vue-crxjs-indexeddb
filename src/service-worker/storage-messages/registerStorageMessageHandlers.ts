import { authorReviewsCache } from './author-reviews-cache';
import { authorReviewsStorage } from '../../infrastructure/storage';
import { broadcastAuthorReview } from './broadcast.author-review';
import { broadcastVideoReview } from './broadcast.video-review';

// Storage message action constants
export const STORAGE_MESSAGE_ACTIONS = {
	LIST_AUTHORS: 'listAuthors',
	GET_AUTHOR: 'getAuthor',
	GET_AUTHOR_BY_NAME: 'getAuthorByName',
	GET_VIDEO: 'getVideo',
	GET_VIDEOS_BY_AUTHOR: 'getVideosByAuthor',
	DELETE_AUTHOR: 'deleteAuthor',
	RATE_VIDEO: 'rateVideo',
	DELETE_VIDEO_REVIEW: 'deleteVideoReview'
} as const;

/**
 * Refresh author cache entry and broadcast the latest entity (or null if removed).
 */
async function refreshCacheAndBroadcast(authorId: string): Promise<void> {
	const author = await authorReviewsStorage.getAuthor(authorId);
	if (author) {
		authorReviewsCache.upsert(authorId, author);
	} else {
		authorReviewsCache.remove(authorId);
	}
	await broadcastAuthorReview(author, authorId);
}

/**
 * Message handler for storage operations from content scripts
 * Returns false if message is not for this handler (allowing other listeners to process it)
 */
function handleStorageMessage(
	message: any,
	sender: chrome.runtime.MessageSender,
	sendResponse: (response: any) => void
): boolean {
	const { action, params = {} } = message;

	// Only handle known storage actions
	if (!action || !Object.values(STORAGE_MESSAGE_ACTIONS).includes(action)) {
		return false; // Let other listeners handle it
	}

	// Handle storage operations asynchronously
	(async () => {
		let result;

		switch (action) {
			case STORAGE_MESSAGE_ACTIONS.LIST_AUTHORS: {
				result = await authorReviewsStorage.getAllAuthors();
				break;
			}

			case STORAGE_MESSAGE_ACTIONS.GET_AUTHOR: {
				result = await authorReviewsCache.getOrAdd(params.authorId, () =>
					authorReviewsStorage.getAuthor(params.authorId)
				);
				break;
			}

			case STORAGE_MESSAGE_ACTIONS.GET_AUTHOR_BY_NAME: {
				result = await authorReviewsStorage.getAuthorByName(params.authorName);
				if (result) {
					authorReviewsCache.upsert(result.id, result);
				}
				break;
			}

			case STORAGE_MESSAGE_ACTIONS.GET_VIDEO: {
				result = await authorReviewsStorage.getVideo(params.videoId);
				break;
			}

			case STORAGE_MESSAGE_ACTIONS.GET_VIDEOS_BY_AUTHOR: {
				result = await authorReviewsStorage.getVideosByAuthor(params.authorId);
				break;
			}

			case STORAGE_MESSAGE_ACTIONS.DELETE_AUTHOR: {
				const { removedVideoIds } = await authorReviewsStorage.deleteAuthor(params.authorId);
				authorReviewsCache.remove(params.authorId);
				await broadcastAuthorReview(null, params.authorId);

				for (const videoId of removedVideoIds) {
					await broadcastVideoReview(null, videoId);
				}
				break;
			}

			case STORAGE_MESSAGE_ACTIONS.RATE_VIDEO: {
				await authorReviewsStorage.upsertVideoReview(params.video, params.authors);

				const video = await authorReviewsStorage.getVideo(params.video.id);
				await broadcastVideoReview(video, params.video.id);

				for (const author of params.authors) {
					await refreshCacheAndBroadcast(author.id);
				}
				break;
			}

			case STORAGE_MESSAGE_ACTIONS.DELETE_VIDEO_REVIEW: {
				const existing = await authorReviewsStorage.getVideo(params.videoId);
				const authorIds = existing?.authorIds ?? [];

				await authorReviewsStorage.deleteVideoReview(params.videoId);
				await broadcastVideoReview(null, params.videoId);

				for (const authorId of authorIds) {
					await refreshCacheAndBroadcast(authorId);
				}
				break;
			}

			default:
				throw new Error(`Unknown action: ${action}`);
		}

		sendResponse(result);
	})();

	// Return true to indicate we will send response asynchronously
	return true;
}

/**
 * Register the message listener for storage operations
 */
export function registerStorageMessageHandlers(): void {
	chrome.runtime.onMessage.addListener(handleStorageMessage);
}
