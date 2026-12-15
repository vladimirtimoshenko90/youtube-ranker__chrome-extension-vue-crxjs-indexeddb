import {
	SERVICE_WORKER_NOTIFICATION_TYPES,
	type AuthorReviewChangedPayload,
	type ServiceWorkerNotification
} from '@/infrastructure/sw-notifications';
import type { AuthorReview } from '@/infrastructure/storage';

/**
 * Broadcasts author review changes to all content scripts on YouTube tabs
 */
export async function broadcastAuthorReview(authorReview: AuthorReview | null, alias: string): Promise<void> {
	const tabs = await chrome.tabs.query({
		url: ['*://youtube.com/*', '*://www.youtube.com/*']
	});

	const message: ServiceWorkerNotification<AuthorReviewChangedPayload> = {
		action: SERVICE_WORKER_NOTIFICATION_TYPES.AUTHOR_REVIEW_CHANGED,
		payload: {
			entity: authorReview,
			authorAlias: alias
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
