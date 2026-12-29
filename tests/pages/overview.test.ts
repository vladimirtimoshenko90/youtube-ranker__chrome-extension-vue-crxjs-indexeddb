import { createApp, nextTick } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import OverviewPage from '@/pages/overview/OverviewPage.vue';
import type { AuthorReview, DataExportEnvelope, VideoReview } from '@/infrastructure/storage';
import { installPageChromeStub } from './_stubs/chrome.stub';

vi.mock('@/infrastructure/components/Rating.vue', () => ({
	default: {
		props: ['modelValue'],
		template: '<span class="rating-mock">{{ modelValue }} stars</span>'
	}
}));

const newestAuthor: AuthorReview = {
	alias: 'newest-channel',
	name: 'Newest Channel',
	lastUpdated: 20,
	averageRating: 4.5,
	videoCount: 1
};

const olderAuthor: AuthorReview = {
	alias: 'older-channel',
	name: 'Older Channel',
	lastUpdated: 10,
	averageRating: null,
	videoCount: 1
};

const newestReview: VideoReview = {
	id: 'newest-video',
	title: 'Newest author video',
	rating: 4,
	skipped: false,
	comment: '',
	lastUpdated: 20,
	authorAliases: [newestAuthor.alias]
};

const olderReview: VideoReview = {
	id: 'older-video',
	title: 'Older author video',
	rating: null,
	skipped: true,
	comment: '',
	lastUpdated: 10,
	authorAliases: [olderAuthor.alias]
};

function mount() {
	const el_root = document.createElement('div');
	document.body.append(el_root);
	const app = createApp(OverviewPage);
	app.mount(el_root);

	return {
		el_root,
		unmount() {
			app.unmount();
			el_root.remove();
		}
	};
}

async function flushPromises() {
	for (let index = 0; index < 5; index += 1) {
		await Promise.resolve();
		await nextTick();
	}
}

async function setFilter(el_root: HTMLElement, value: string) {
	const el_filter = el_root.querySelector<HTMLInputElement>('#author-filter');
	if (!el_filter) throw new Error('Author filter not rendered');

	el_filter.value = value;
	el_filter.dispatchEvent(new Event('input'));
	await flushPromises();
}

function createAuthors(count: number, namePrefix = 'Author') {
	return Array.from({ length: count }, (_, index): AuthorReview => ({
		alias: `${namePrefix.toLowerCase()}-${index + 1}`,
		name: `${namePrefix} ${index + 1}`,
		lastUpdated: count - index,
		averageRating: null,
		videoCount: 1
	}));
}

describe('overview page', () => {
	it('opens with the newest author selected and shows their videos', async () => {
		// arrange
		installPageChromeStub({
			authors: [olderAuthor, newestAuthor],
			videosByAuthor: {
				[newestAuthor.alias]: [newestReview],
				[olderAuthor.alias]: [olderReview]
			}
		});
		const mounted = mount();

		// act
		await flushPromises();
		const rows = mounted.el_root.querySelectorAll<HTMLButtonElement>('.author-list-item');
		const detail = mounted.el_root.querySelector('.author-detail');

		// assert
		expect(rows[0].textContent).toContain(newestAuthor.name);
		expect(rows[1].textContent).toContain(olderAuthor.name);
		expect(rows[0].getAttribute('aria-pressed')).toBe('true');
		expect(detail?.textContent).toContain(newestReview.title);
		expect(detail?.textContent).not.toContain(olderReview.title);
		mounted.unmount();
	});

	it('shows the author handle in the list rows and the detail header', async () => {
		// arrange
		installPageChromeStub({
			authors: [olderAuthor, newestAuthor],
			videosByAuthor: {
				[newestAuthor.alias]: [newestReview],
				[olderAuthor.alias]: [olderReview]
			}
		});
		const mounted = mount();

		// act
		await flushPromises();
		const rows = mounted.el_root.querySelectorAll<HTMLButtonElement>('.author-list-item');
		const detail = mounted.el_root.querySelector('.author-detail');

		// assert
		expect(rows[0].textContent).toContain(`@${newestAuthor.alias}`);
		expect(rows[1].textContent).toContain(`@${olderAuthor.alias}`);
		expect(detail?.textContent).toContain(`@${newestAuthor.alias}`);
		mounted.unmount();
	});

	it('swaps the video pane when another author is selected', async () => {
		// arrange
		installPageChromeStub({
			authors: [newestAuthor, olderAuthor],
			videosByAuthor: {
				[newestAuthor.alias]: [newestReview],
				[olderAuthor.alias]: [olderReview]
			}
		});
		const mounted = mount();
		await flushPromises();

		// act
		mounted.el_root.querySelectorAll<HTMLButtonElement>('.author-list-item')[1].click();
		await flushPromises();
		const detail = mounted.el_root.querySelector('.author-detail');

		// assert
		expect(
			mounted.el_root.querySelectorAll<HTMLButtonElement>('.author-list-item')[1].getAttribute('aria-pressed')
		).toBe('true');
		expect(detail?.textContent).toContain(olderReview.title);
		expect(detail?.textContent).not.toContain(newestReview.title);
		mounted.unmount();
	});

	it('shows an empty state when no authors are stored', async () => {
		// arrange
		installPageChromeStub();
		const mounted = mount();

		// act
		await flushPromises();

		// assert
		expect(mounted.el_root.querySelector('.empty-state')?.textContent).toContain('No reviews yet.');
		expect(mounted.el_root.querySelector('.overview__panes')).toBeNull();
		mounted.unmount();
	});

	it('selects the next author after deleting the selected author', async () => {
		// arrange
		installPageChromeStub({ authors: [newestAuthor, olderAuthor] });
		vi.stubGlobal('confirm', vi.fn().mockReturnValue(true));
		const mounted = mount();
		await flushPromises();

		// act
		mounted.el_root.querySelector<HTMLButtonElement>('.author-detail__delete')?.click();
		await flushPromises();

		// assert
		const rows = mounted.el_root.querySelectorAll<HTMLButtonElement>('.author-list-item');
		expect(rows).toHaveLength(1);
		expect(rows[0].textContent).toContain(olderAuthor.name);
		expect(rows[0].getAttribute('aria-pressed')).toBe('true');
		vi.unstubAllGlobals();
		mounted.unmount();
	});

	it('filters live by name and alias regardless of case', async () => {
		// arrange
		installPageChromeStub({
			authors: [olderAuthor, newestAuthor]
		});
		const mounted = mount();
		await flushPromises();

		// act
		await setFilter(mounted.el_root, 'OLDER');

		// assert
		const rows = mounted.el_root.querySelectorAll<HTMLButtonElement>('.author-list-item');
		expect(rows).toHaveLength(1);
		expect(rows[0].textContent).toContain(olderAuthor.name);

		// act
		await setFilter(mounted.el_root, 'NEWEST-CHANNEL');

		// assert
		const aliasRows = mounted.el_root.querySelectorAll<HTMLButtonElement>('.author-list-item');
		expect(aliasRows).toHaveLength(1);
		expect(aliasRows[0].textContent).toContain(newestAuthor.name);
		mounted.unmount();
	});

	it('keeps a matching selection and falls back when the filter misses', async () => {
		// arrange
		installPageChromeStub({
			authors: [olderAuthor, newestAuthor],
			videosByAuthor: {
				[newestAuthor.alias]: [newestReview],
				[olderAuthor.alias]: [olderReview]
			}
		});
		const mounted = mount();
		await flushPromises();

		// act
		await setFilter(mounted.el_root, 'newest');

		// assert
		expect(mounted.el_root.querySelector('.author-detail')?.textContent).toContain(newestReview.title);

		// act
		await setFilter(mounted.el_root, 'older');

		// assert
		expect(mounted.el_root.querySelector('.author-detail')?.textContent).toContain(olderReview.title);
		mounted.unmount();
	});

	it('updates and clears the filtered author count', async () => {
		// arrange
		installPageChromeStub({ authors: [olderAuthor, newestAuthor] });
		const mounted = mount();
		await flushPromises();

		// act
		await setFilter(mounted.el_root, 'older');

		// assert
		expect(mounted.el_root.querySelector('.overview__author-count')?.textContent).toContain('1 of 2 authors');

		// act
		await setFilter(mounted.el_root, '');

		// assert
		expect(mounted.el_root.querySelector('.overview__author-count')?.textContent).toContain('2 authors');
		mounted.unmount();
	});

	it('shows no-match instead of author detail or the empty state', async () => {
		// arrange
		installPageChromeStub({ authors: [olderAuthor, newestAuthor] });
		const mounted = mount();
		await flushPromises();

		// act
		await setFilter(mounted.el_root, 'missing');

		// assert
		expect(mounted.el_root.querySelector('.author-list__no-match')?.textContent).toContain(
			'No authors match "missing"'
		);
		expect(mounted.el_root.querySelector('.empty-state')).toBeNull();
		expect(mounted.el_root.querySelector('.author-detail')).toBeNull();

		// act
		mounted.el_root.querySelector<HTMLButtonElement>('.author-list__clear')?.click();
		await flushPromises();

		// assert
		expect(mounted.el_root.querySelectorAll('.author-list-item')).toHaveLength(2);
		mounted.unmount();
	});

	it('selects the first remaining match after deleting a filtered author', async () => {
		// arrange
		installPageChromeStub({ authors: [olderAuthor, newestAuthor] });
		vi.stubGlobal('confirm', vi.fn().mockReturnValue(true));
		const mounted = mount();
		await flushPromises();
		await setFilter(mounted.el_root, 'channel');

		// act
		mounted.el_root.querySelector<HTMLButtonElement>('.author-detail__delete')?.click();
		await flushPromises();

		// assert
		const rows = mounted.el_root.querySelectorAll<HTMLButtonElement>('.author-list-item');
		expect(rows).toHaveLength(1);
		expect(rows[0].textContent).toContain(olderAuthor.name);
		expect(rows[0].getAttribute('aria-pressed')).toBe('true');
		vi.unstubAllGlobals();
		mounted.unmount();
	});

	it('opens with only the first 20 of 45 authors', async () => {
		// arrange
		const authors = createAuthors(45);
		installPageChromeStub({ authors });
		const mounted = mount();

		// act
		await flushPromises();
		const rows = mounted.el_root.querySelectorAll<HTMLButtonElement>('.author-list-item');

		// assert
		expect(rows).toHaveLength(20);
		expect(rows[0].textContent).toContain('Author 1');
		mounted.unmount();
	});

	it('shows all 7 authors without load more', async () => {
		// arrange
		installPageChromeStub({ authors: createAuthors(7) });
		const mounted = mount();

		// act
		await flushPromises();

		// assert
		expect(mounted.el_root.querySelectorAll<HTMLButtonElement>('.author-list-item')).toHaveLength(7);
		expect(mounted.el_root.querySelector('.author-list__load-more')).toBeNull();
		mounted.unmount();
	});

	it('appends the next 20 authors and hides load more at the end', async () => {
		// arrange
		installPageChromeStub({ authors: createAuthors(45) });
		const mounted = mount();
		await flushPromises();

		// act
		mounted.el_root.querySelector<HTMLButtonElement>('.author-list__load-more-button')?.click();
		await flushPromises();

		// assert
		expect(mounted.el_root.querySelectorAll<HTMLButtonElement>('.author-list-item')).toHaveLength(40);
		expect(mounted.el_root.querySelector('.author-list__load-more')?.textContent).toContain('Load more — 40 of 45');

		// act
		mounted.el_root.querySelector<HTMLButtonElement>('.author-list__load-more-button')?.click();
		await flushPromises();

		// assert
		expect(mounted.el_root.querySelectorAll<HTMLButtonElement>('.author-list-item')).toHaveLength(45);
		expect(mounted.el_root.querySelector('.author-list__load-more')).toBeNull();
		mounted.unmount();
	});

	it('resets revealed authors to the first 20 when the filter changes', async () => {
		// arrange
		const matchingAuthors = createAuthors(30, 'Match');
		const otherAuthors = createAuthors(15, 'Other');
		installPageChromeStub({ authors: [...matchingAuthors, ...otherAuthors] });
		const mounted = mount();
		await flushPromises();
		mounted.el_root.querySelector<HTMLButtonElement>('.author-list__load-more-button')?.click();
		await flushPromises();

		// act
		await setFilter(mounted.el_root, 'Match');

		// assert
		expect(mounted.el_root.querySelectorAll<HTMLButtonElement>('.author-list-item')).toHaveLength(20);
		mounted.unmount();
	});
});

describe('overview toolbar export and import', () => {
	afterEach(() => {
		vi.restoreAllMocks();
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it('downloads a date-named backup of the export envelope without confirmation', async () => {
		// arrange
		const envelope: DataExportEnvelope = {
			dbVersion: 1,
			exportedAt: 1234,
			_summary: { authorCount: 1, videoCount: 1 },
			stores: {
				authorReviews: [newestAuthor],
				videoReviews: [newestReview]
			}
		};
		installPageChromeStub({ authors: [newestAuthor], exportEnvelope: envelope });
		const confirmSpy = vi.fn().mockReturnValue(false);
		vi.stubGlobal('confirm', confirmSpy);
		const mounted = mount();
		await flushPromises();

		vi.useFakeTimers();
		vi.setSystemTime(new Date(2026, 11, 29, 12, 0, 0));
		const clickedAnchors: HTMLAnchorElement[] = [];
		vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
			clickedAnchors.push(this);
		});
		const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:overview-export');
		vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

		// act
		mounted.el_root.querySelector<HTMLButtonElement>('.overview__export')?.click();
		await flushPromises();

		// assert
		expect(confirmSpy).not.toHaveBeenCalled();
		expect(clickedAnchors).toHaveLength(1);
		expect(clickedAnchors[0].download).toBe('youtube-ranker__2026-12-29.json');
		const blob = createObjectURLSpy.mock.calls[0]?.[0] as Blob;
		expect(JSON.parse(await blob.text())).toEqual(envelope);
		mounted.unmount();
	});

	it('exports the empty database from the empty state', async () => {
		// arrange
		const envelope: DataExportEnvelope = {
			dbVersion: 1,
			exportedAt: 0,
			_summary: { authorCount: 0, videoCount: 0 },
			stores: { authorReviews: [], videoReviews: [] }
		};
		installPageChromeStub({ exportEnvelope: envelope });
		const mounted = mount();
		await flushPromises();

		vi.useFakeTimers();
		vi.setSystemTime(new Date(2026, 11, 29, 12, 0, 0));
		const clickedAnchors: HTMLAnchorElement[] = [];
		vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
			clickedAnchors.push(this);
		});
		const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:overview-export');

		// act
		const el_export = mounted.el_root.querySelector<HTMLButtonElement>('.overview__export');
		if (!el_export) throw new Error('Export button not rendered in the empty state');
		el_export.click();
		await flushPromises();

		// assert
		expect(mounted.el_root.querySelector('.empty-state')?.textContent).toContain('No reviews yet.');
		expect(mounted.el_root.querySelector('.overview__import-button')).not.toBeNull();
		expect(clickedAnchors).toHaveLength(1);
		expect(clickedAnchors[0].download).toBe('youtube-ranker__2026-12-29.json');
		const blob = createObjectURLSpy.mock.calls[0]?.[0] as Blob;
		expect(JSON.parse(await blob.text())).toEqual(envelope);
		mounted.unmount();
	});

	async function pickImportFile(el_root: HTMLElement, content: string) {
		const el_input = el_root.querySelector<HTMLInputElement>('.overview__import-input');
		if (!el_input) throw new Error('Import input not rendered');
		const file = new File([content], 'backup.json', { type: 'application/json' });
		Object.defineProperty(el_input, 'files', { value: [file], configurable: true });
		el_input.dispatchEvent(new Event('change'));
		await flushPromises();
	}

	it('sends no import message when confirmation is declined', async () => {
		// arrange
		const onImport = vi.fn();
		installPageChromeStub({ authors: [newestAuthor], onImport });
		const confirmSpy = vi.fn().mockReturnValue(false);
		vi.stubGlobal('confirm', confirmSpy);
		const mounted = mount();
		await flushPromises();
		const el_input = mounted.el_root.querySelector<HTMLInputElement>('.overview__import-input');
		if (!el_input) throw new Error('Import input not rendered');
		const inputClickSpy = vi.spyOn(el_input, 'click').mockImplementation(() => {});

		// act
		mounted.el_root.querySelector<HTMLButtonElement>('.overview__import-button')?.click();
		await flushPromises();
		await pickImportFile(mounted.el_root, JSON.stringify({ dbVersion: 1 }));

		// assert
		expect(inputClickSpy).toHaveBeenCalled();
		expect(confirmSpy.mock.calls[0]?.[0]).toContain('not deleted');
		expect(onImport).not.toHaveBeenCalled();
		expect(mounted.el_root.querySelector('.overview__import-summary')).toBeNull();
		expect(mounted.el_root.querySelector('.overview__import-error')).toBeNull();
		mounted.unmount();
	});

	it('shows the import summary after a confirmed import', async () => {
		// arrange
		const onImport = vi.fn();
		installPageChromeStub({
			authors: [newestAuthor],
			importResult: { added: 12, updated: 3, skipped: 40, orphaned: 1 },
			onImport
		});
		vi.stubGlobal('confirm', vi.fn().mockReturnValue(true));
		const mounted = mount();
		await flushPromises();
		const payload = { dbVersion: 1, exportedAt: 7, stores: { authorReviews: [], videoReviews: [] } };

		// act
		await pickImportFile(mounted.el_root, JSON.stringify(payload));

		// assert
		expect(onImport).toHaveBeenCalledWith(payload);
		expect(mounted.el_root.querySelector('.overview__import-summary')?.textContent).toContain(
			'12 added, 3 updated, 40 skipped, 1 orphaned'
		);
		expect(mounted.el_root.querySelector('.overview__import-error')).toBeNull();
		mounted.unmount();
	});

	it('shows the validation error when the import is refused', async () => {
		// arrange
		const refusal = 'Cannot import file: dbVersion 2 is newer than the running database version 1';
		installPageChromeStub({ authors: [newestAuthor], importError: refusal });
		vi.stubGlobal('confirm', vi.fn().mockReturnValue(true));
		const mounted = mount();
		await flushPromises();

		// act
		await pickImportFile(mounted.el_root, JSON.stringify({ dbVersion: 2 }));

		// assert
		expect(mounted.el_root.querySelector('.overview__import-error')?.textContent).toContain(refusal);
		expect(mounted.el_root.querySelector('.overview__import-summary')).toBeNull();
		mounted.unmount();
	});

	it('shows an error without confirming when the file is not valid JSON', async () => {
		// arrange
		const onImport = vi.fn();
		installPageChromeStub({ authors: [newestAuthor], onImport });
		const confirmSpy = vi.fn().mockReturnValue(true);
		vi.stubGlobal('confirm', confirmSpy);
		const mounted = mount();
		await flushPromises();

		// act
		await pickImportFile(mounted.el_root, '{not valid json');

		// assert
		expect(confirmSpy).not.toHaveBeenCalled();
		expect(onImport).not.toHaveBeenCalled();
		expect(mounted.el_root.querySelector('.overview__import-error')?.textContent).toContain('not valid JSON');
		mounted.unmount();
	});

	it('shows authors added by the import after the list refresh', async () => {
		// arrange
		const storedAuthors = [newestAuthor];
		const importedAuthor: AuthorReview = {
			alias: 'imported-channel',
			name: 'Imported Channel',
			lastUpdated: 5,
			averageRating: null,
			videoCount: 1
		};
		installPageChromeStub({
			authors: storedAuthors,
			importResult: { added: 1, updated: 0, skipped: 0, orphaned: 0 },
			onImport: () => {
				storedAuthors.push(importedAuthor);
			}
		});
		vi.stubGlobal('confirm', vi.fn().mockReturnValue(true));
		const mounted = mount();
		await flushPromises();

		// act
		await pickImportFile(mounted.el_root, JSON.stringify({ dbVersion: 1 }));

		// assert
		const rows = Array.from(mounted.el_root.querySelectorAll('.author-list-item'));
		expect(rows.some((row) => row.textContent?.includes(importedAuthor.name))).toBe(true);
		mounted.unmount();
	});
});
