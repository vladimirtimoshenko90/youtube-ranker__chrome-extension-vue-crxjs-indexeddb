import { createApp, nextTick } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import OverviewPage from '@/pages/overview/OverviewPage.vue';
import type { AuthorReview, VideoReview } from '@/infrastructure/storage';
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
});
