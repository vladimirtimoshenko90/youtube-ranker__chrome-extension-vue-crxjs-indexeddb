import { createApp } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import AuthorList from '@/pages/__shared/AuthorList.vue';
import type { AuthorReview } from '@/infrastructure/storage';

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
	videoCount: 2
};

const skipOnlyAuthor: AuthorReview = {
	alias: 'skip-only-channel',
	name: 'Skip Only Channel',
	lastUpdated: 10,
	averageRating: null,
	videoCount: 1
};

function mount(onSelect: (alias: string) => void) {
	const el_root = document.createElement('div');
	document.body.append(el_root);
	const app = createApp(AuthorList, {
		authors: [newestAuthor, skipOnlyAuthor],
		onSelect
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

describe('AuthorList', () => {
	it('shows author summaries and emits the selected alias', () => {
		// arrange
		const onSelect = vi.fn();
		const mounted = mount(onSelect);
		const rows = mounted.el_root.querySelectorAll<HTMLButtonElement>('.author-list-item');

		// act
		rows[1].click();

		// assert
		expect(rows[0].textContent).toContain('Newest Channel');
		expect(rows[0].textContent).toContain('2 videos');
		expect(rows[0].querySelector('.author-avatar')?.textContent).toBe('N');
		expect(rows[0].querySelector('.rating-mock')?.textContent).toBe('4.5 stars');
		expect(rows[1].textContent).toContain('Skip Only Channel');
		expect(rows[1].textContent).toContain('1 video');
		expect(rows[1].querySelector('.author-avatar')?.textContent).toBe('S');
		expect(rows[1].querySelector('.rating-mock')).toBeNull();
		expect(onSelect).toHaveBeenCalledWith(skipOnlyAuthor.alias);
		mounted.unmount();
	});
});
