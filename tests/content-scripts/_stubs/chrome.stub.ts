import type { AuthorReview, VideoReview } from '@/infrastructure/storage';

/**
 * Thin SW/`chrome.runtime` stub for inject fixture tests.
 * getVideo stays empty (unrated). getAuthor returns a stored average so
 * `.author-rating` can render when scrape identified that alias.
 * Pass `storedAverageAliases` to return an average only for those aliases.
 * Pass `skipOnlyAliases` to return `videoCount` greater than 0 with `averageRating` null.
 * List endpoints → [].
 * Action strings match STORAGE_MESSAGE_ACTIONS / OTHER_MESSAGE_ACTIONS —
 * do not import those modules (they register listeners at load time).
 */

type RuntimeMessage = {
	action?: string;
	params?: Record<string, unknown>;
};

type MessageListener = (message: unknown, sender: unknown, sendResponse: (response?: unknown) => void) => void;

type ChromeStubOptions = {
	storedAverageAliases?: string[];
	skipOnlyAliases?: string[];
	storedVideoReviews?: VideoReview[];
	storedAuthorReviews?: AuthorReview[];
	getVideoReview?: (videoId: string) => Promise<VideoReview | null> | VideoReview | null;
};

export function installChromeStub(options: ChromeStubOptions = {}): void {
	const listeners = new Set<MessageListener>();
	const storedAverageAliases = options.storedAverageAliases;
	const skipOnlyAliases = options.skipOnlyAliases;
	const storedVideoReviews = options.storedVideoReviews;
	const storedAuthorReviews = options.storedAuthorReviews;
	const getVideoReview = options.getVideoReview;

	const sendMessage = async (message: RuntimeMessage): Promise<unknown> => {
		switch (message.action) {
			case 'getVideo': {
				const videoId = typeof message.params?.videoId === 'string' ? message.params.videoId : '';
				if (getVideoReview) return getVideoReview(videoId);
				return storedVideoReviews?.find((review) => review.id === videoId) ?? null;
			}
			case 'getAuthorByName':
				return null;
			case 'getAuthor': {
				const alias = typeof message.params?.alias === 'string' ? message.params.alias : '';
				if (!alias) return null;
				if (storedAuthorReviews) {
					return storedAuthorReviews.find((review) => review.alias === alias) ?? null;
				}
				if (skipOnlyAliases?.includes(alias)) {
					return {
						alias,
						name: alias,
						lastUpdated: 0,
						averageRating: null,
						videoCount: 1
					};
				}
				if (storedAverageAliases && !storedAverageAliases.includes(alias)) return null;
				return {
					alias,
					name: alias,
					lastUpdated: 0,
					averageRating: 4,
					videoCount: 1
				};
			}
			case 'listAuthors':
			case 'getVideosByAuthor':
				return [];
			case 'deleteAuthor':
			case 'rateVideo':
			case 'deleteVideoReview':
			case 'openAuthorOverview':
				return undefined;
			default:
				return undefined;
		}
	};

	(globalThis as typeof globalThis & { chrome: typeof chrome }).chrome = {
		runtime: {
			sendMessage,
			onMessage: {
				addListener: (listener: MessageListener) => {
					listeners.add(listener);
				},
				removeListener: (listener: MessageListener) => {
					listeners.delete(listener);
				}
			},
			getURL: (path: string) => `chrome-extension://test-id/${path}`
		}
	} as typeof chrome;
}
