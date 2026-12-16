/**
 * Thin SW/`chrome.runtime` stub for inject fixture tests.
 * Empty ratings: getVideo / getAuthor → null; list endpoints → [].
 * Action strings match STORAGE_MESSAGE_ACTIONS / OTHER_MESSAGE_ACTIONS —
 * do not import those modules (they register listeners at load time).
 */

type RuntimeMessage = {
	action?: string;
	params?: Record<string, unknown>;
};

type MessageListener = (message: unknown, sender: unknown, sendResponse: (response?: unknown) => void) => void;

export function installChromeStub(): void {
	const listeners = new Set<MessageListener>();

	const sendMessage = async (message: RuntimeMessage): Promise<unknown> => {
		switch (message.action) {
			case 'getVideo':
			case 'getAuthor':
			case 'getAuthorByName':
				return null;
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
