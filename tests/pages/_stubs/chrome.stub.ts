import type { AuthorReview, DataExportEnvelope, DataImportResult, VideoReview } from '@/infrastructure/storage';

type RuntimeMessage = {
	action?: string;
	params?: Record<string, unknown>;
};

type PageChromeStubOptions = {
	authors?: AuthorReview[];
	videosByAuthor?: Record<string, VideoReview[]>;
	exportEnvelope?: DataExportEnvelope;
	importResult?: DataImportResult;
	importError?: string;
	onImport?: (payload: unknown) => void;
};

export function installPageChromeStub(options: PageChromeStubOptions = {}): void {
	const authors = options.authors ?? [];
	const videosByAuthor = options.videosByAuthor ?? {};

	const sendMessage = async (message: RuntimeMessage): Promise<unknown> => {
		switch (message.action) {
			case 'listAuthors':
				return [...authors];
			case 'getAuthor': {
				const alias = typeof message.params?.alias === 'string' ? message.params.alias : '';
				return authors.find((author) => author.alias === alias) ?? null;
			}
			case 'getVideosByAuthor': {
				const alias = typeof message.params?.alias === 'string' ? message.params.alias : '';
				return videosByAuthor[alias] ?? [];
			}
			case 'exportData':
				return (
					options.exportEnvelope ?? {
						dbVersion: 1,
						exportedAt: 0,
						_summary: { authorCount: 0, videoCount: 0 },
						stores: { authorReviews: [], videoReviews: [] }
					}
				);
			case 'importData': {
				options.onImport?.(message.params?.payload);
				if (options.importError) {
					return { error: options.importError };
				}
				return options.importResult ?? { added: 0, updated: 0, skipped: 0, orphaned: 0 };
			}
			default:
				return undefined;
		}
	};

	(globalThis as typeof globalThis & { chrome: typeof chrome }).chrome = {
		runtime: { sendMessage }
	} as typeof chrome;
}
