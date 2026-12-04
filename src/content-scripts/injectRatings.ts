import VideoRatingsInject, { RatingsInjectContext } from './VideoRatingsInject.vue';

import type { AuthorInput } from '@/infrastructure/storage';
import { createApp } from 'vue';

export function injectRatings(
	el_injectInto: Element,
	context: RatingsInjectContext,
	readOnly: boolean,
	videoInfo: {
		videoId: string;
		videoTitle: string;
		authors: AuthorInput[];
	}
): void {
	const el_root = document.createElement('div');
	el_injectInto.appendChild(el_root);

	const app = createApp(VideoRatingsInject, {
		...videoInfo,
		context,
		readOnly
	});

	app.mount(el_root);
}
