import { createApp, nextTick } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import AuthorOverviewPage from '@/pages/author-overview/AuthorOverviewPage.vue';
import type { AuthorReview, VideoReview } from '@/infrastructure/storage';
import { installPageChromeStub } from './_stubs/chrome.stub';

vi.mock('@/infrastructure/components/Rating.vue', () => ({
	default: {
		props: ['modelValue'],
		template: '<span class="rating-mock">{{ modelValue }} stars</span>'
	}
}));

const author: AuthorReview = {
	alias: 'quiet-channel',
	name: 'Quiet Channel',
	lastUpdated: 20,
	averageRating: 4.5,
	videoCount: 1
};

const review: VideoReview = {
	id: 'video-1',
	title: 'A stored review',
	rating: 4.5,
	skipped: false,
	comment: 'A useful video',
	lastUpdated: 10,
	authorAliases: ['quiet-channel']
};

function mount() {
	const el_root = document.createElement('div');
	document.body.append(el_root);
	const app = createApp(AuthorOverviewPage);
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
	for (let index = 0; index < 4; index += 1) {
		await Promise.resolve();
		await nextTick();
	}
}

describe('author-overview page', () => {
	it('shows the stored author and their reviews', async () => {
		// arrange
		const previousUrl = `${window.location.pathname}${window.location.search}`;
		window.history.replaceState({}, '', `?alias=${author.alias}`);
		installPageChromeStub({ authors: [author], videosByAuthor: { [author.alias]: [review] } });
		const mounted = mount();

		// act
		await flushPromises();
		const detail = mounted.el_root.querySelector('.author-detail');

		// assert
		expect(detail?.querySelector('.author-avatar')?.textContent).toBe('Q');
		expect(detail?.querySelector('.author-detail__name')?.textContent).toContain(author.name);
		expect(detail?.textContent).toContain('@quiet-channel');
		expect(detail?.textContent).toContain('1 video');
		expect(detail?.querySelector('.review-row')?.textContent).toContain(review.title);
		mounted.unmount();
		window.history.replaceState({}, '', previousUrl);
	});

	it('shows not-found for an alias without a stored author', async () => {
		// arrange
		const previousUrl = `${window.location.pathname}${window.location.search}`;
		window.history.replaceState({}, '', '?alias=missing-channel');
		installPageChromeStub();
		const mounted = mount();

		// act
		await flushPromises();
		const notFound = mounted.el_root.querySelector('.not-found');

		// assert
		expect(notFound?.textContent).toContain('No reviews found');
		expect(notFound?.textContent).toContain('There are no saved reviews for missing-channel.');
		mounted.unmount();
		window.history.replaceState({}, '', previousUrl);
	});
});
