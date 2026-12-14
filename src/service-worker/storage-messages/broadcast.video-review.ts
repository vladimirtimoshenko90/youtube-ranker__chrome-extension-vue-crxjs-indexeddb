import {
	SERVICE_WORKER_NOTIFICATION_TYPES,
	type ServiceWorkerNotification,
	type VideoReviewChangedPayload
} from '@/infrastructure/sw-notifications';
import type { VideoReview } from '@/infrastructure/storage';

/**
 * Broadcasts video review changes to content scripts on YouTube tabs.
 */
export async function broadcastVideoReview(
	videoReview: VideoReview | null,
	videoId: string
): Promise<void> {
	const tabs = await chrome.tabs.query({
		url: ['*://youtube.com/*', '*://www.youtube.com/*']
	});

	const message: ServiceWorkerNotification<VideoReviewChangedPayload> = {
		action: SERVICE_WORKER_NOTIFICATION_TYPES.VIDEO_REVIEW_CHANGED,
		payload: {
			entity: videoReview,
			videoId
		}
	};

	for (const tab of tabs) {
		if (tab.id) {
			chrome.tabs.sendMessage(tab.id, message).catch(() => {
				// Silently ignore errors (e.g., tab doesn't have content script)
			});
		}
	}
}
