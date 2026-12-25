import type { AuthorReview, VideoReview } from '@/infrastructure/storage';

type RuntimeMessage = {
	action?: string;
	params?: Record<string, unknown>;
};

type PageChromeStubOptions = {
	authors?: AuthorReview[];
	videosByAuthor?: Record<string, VideoReview[]>;
};

export function installPageChromeStub(options: PageChromeStubOptions = {}): void {
	const authors = options.authors ?? [];
	const videosByAuthor = options.videosByAuthor ?? {};

	const sendMessage = async (message: RuntimeMessage): Promise<unknown> => {
		switch (message.action) {
			case 'listAuthors':
				return authors;
			case 'getAuthor': {
				const alias = typeof message.params?.alias === 'string' ? message.params.alias : '';
				return authors.find((author) => author.alias === alias) ?? null;
			}
			case 'getVideosByAuthor': {
				const alias = typeof message.params?.alias === 'string' ? message.params.alias : '';
				return videosByAuthor[alias] ?? [];
			}
			default:
				return undefined;
		}
	};

	(globalThis as typeof globalThis & { chrome: typeof chrome }).chrome = {
		runtime: { sendMessage }
	} as typeof chrome;
}
