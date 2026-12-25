import { createApp } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import AuthorAvatar from '@/pages/__shared/AuthorAvatar.vue';
import VideoReviewRow from '@/pages/__shared/VideoReviewRow.vue';
import LoadingState from '@/pages/__shared/LoadingState.vue';
import NoReviewsYet from '@/pages/overview/NoReviewsYet.vue';
import AuthorNotFound from '@/pages/author-overview/AuthorNotFound.vue';
import { formatDate } from '@/infrastructure/utils/dateUtils';
import type { VideoReview } from '@/infrastructure/storage';

vi.mock('@/infrastructure/components/Rating.vue', () => ({
	default: {
		props: ['modelValue'],
		template: '<span class="rating-mock">{{ modelValue }} stars</span>'
	}
}));

function mount(component: object, props: Record<string, unknown> = {}) {
	const el_root = document.createElement('div');
	document.body.append(el_root);
	const app = createApp(component, props);
	app.mount(el_root);

	return {
		el_root,
		unmount() {
			app.unmount();
			el_root.remove();
		}
	};
}

describe('shared page components', () => {
	it('shows the author initial in a fixed avatar stub', () => {
		// arrange
		const mounted = mount(AuthorAvatar, { name: 'Quiet Channel' });

		// act
		const avatar = mounted.el_root.querySelector('.author-avatar');

		// assert
		expect(avatar?.textContent).toBe('Q');
		expect(avatar?.getAttribute('aria-hidden')).toBe('true');
		mounted.unmount();
	});

	it('shows review fields without printing the full watch URL', () => {
		// arrange
		const timestamp = new Date('2024-06-15T12:30:00.000Z').getTime();
		const review: VideoReview = {
			id: 'video-1',
			title: 'A reviewed video',
			rating: 4.5,
			skipped: false,
			comment: 'Worth revisiting',
			lastUpdated: timestamp,
			authorAliases: ['quiet-channel']
		};
		const mounted = mount(VideoReviewRow, { review });

		// act
		const row = mounted.el_root.querySelector('.review-row');

		// assert
		expect(row?.textContent).toContain('A reviewed video');
		expect(row?.querySelector('.rating-mock')?.textContent).toBe('4.5 stars');
		expect(row?.textContent).toContain('Worth revisiting');
		expect(row?.querySelector('.review-row__date')?.textContent).toBe(formatDate(timestamp));
		expect(row?.querySelector('button.delete-btn')).not.toBeNull();
		expect(row?.textContent).not.toContain('youtube.com/watch');
		mounted.unmount();
	});

	it('keeps the skip state and shared state messages visible', () => {
		// arrange
		const skippedReview: VideoReview = {
			id: 'video-2',
			title: 'A skipped video',
			rating: null,
			skipped: true,
			comment: '',
			lastUpdated: 0,
			authorAliases: []
		};
		const mountedSkipped = mount(VideoReviewRow, { review: skippedReview });
		const mountedLoading = mount(LoadingState);
		const mountedEmpty = mount(NoReviewsYet);
		const mountedNotFound = mount(AuthorNotFound, { alias: 'quiet-channel' });

		// act
		const skippedMessage = mountedSkipped.el_root.querySelector('.review-row__skipped')?.textContent;

		// assert
		expect(skippedMessage).toContain('not relevant');
		expect(mountedLoading.el_root.textContent).toContain('Loading…');
		expect(mountedEmpty.el_root.textContent).toContain('No reviews yet.');
		expect(mountedNotFound.el_root.textContent).toContain('No reviews found');
		expect(mountedNotFound.el_root.textContent).toContain('There are no saved reviews for quiet-channel.');
		mountedSkipped.unmount();
		mountedLoading.unmount();
		mountedEmpty.unmount();
		mountedNotFound.unmount();
	});

	it('uses a question mark when the author name is blank', () => {
		// arrange
		const mounted = mount(AuthorAvatar, { name: '  ' });

		// act
		const initial = mounted.el_root.querySelector('.author-avatar')?.textContent;

		// assert
		expect(initial).toBe('?');
		mounted.unmount();
	});
});
