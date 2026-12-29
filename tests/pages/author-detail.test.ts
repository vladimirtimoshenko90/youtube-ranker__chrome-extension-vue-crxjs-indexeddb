import { createApp, nextTick } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import AuthorDetail from '@/pages/__shared/AuthorDetail.vue';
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

function mount(onAuthorUpdated?: (alias: string, author: AuthorReview | null) => void) {
	const el_root = document.createElement('div');
	document.body.append(el_root);
	const app = createApp(AuthorDetail, {
		author,
		onAuthorUpdated
	});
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

describe('AuthorDetail', () => {
	it('shows the stored author and their videos', async () => {
		// arrange
		installPageChromeStub({ authors: [author], videosByAuthor: { [author.alias]: [review] } });
		const mounted = mount();

		// act
		await flushPromises();
		const detail = mounted.el_root.querySelector('.author-detail');

		// assert
		expect(detail?.querySelector('.author-avatar')?.textContent).toBe('Q');
		expect(detail?.querySelector('.author-detail__name')?.getAttribute('href')).toBe(
			'https://www.youtube.com/@quiet-channel'
		);
		expect(detail?.textContent).toContain('@quiet-channel');
		expect(detail?.textContent).toContain('1 video');
		expect(detail?.querySelector('.rating-mock')?.textContent).toBe('4.5 stars');
		expect(detail?.textContent).toContain('A stored review');
		mounted.unmount();
	});

	it('confirms author deletion and emits the updated alias', async () => {
		// arrange
		installPageChromeStub({ authors: [author] });
		const confirmSpy = vi.fn().mockReturnValue(true);
		vi.stubGlobal('confirm', confirmSpy);
		const onAuthorUpdated = vi.fn();
		const mounted = mount(onAuthorUpdated);

		// act
		mounted.el_root.querySelector<HTMLButtonElement>('.author-detail__delete')?.click();
		await flushPromises();

		// assert
		expect(confirmSpy).toHaveBeenCalledWith(
			'Remove "Quiet Channel" (1 video)?\n' +
				'Sole-owned videos will be deleted; shared collab videos stay for other authors.\n' +
				'This cannot be undone.'
		);
		expect(onAuthorUpdated).toHaveBeenCalledWith(author.alias, null);
		vi.unstubAllGlobals();
		mounted.unmount();
	});
});
