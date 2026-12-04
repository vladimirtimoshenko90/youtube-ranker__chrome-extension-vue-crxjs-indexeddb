import VideoRatingsInject, { RatingsInjectContext } from './VideoRatingsInject.vue';

import type { ScrapedVideoData } from './scraping/ScrapedVideoData';
import { createApp } from 'vue';

export function injectRatings(
	el_injectInto: Element,
	context: RatingsInjectContext,
	readOnly: boolean,
	videoData: ScrapedVideoData
): void {
	const el_root = document.createElement('div');
	el_injectInto.appendChild(el_root);

	const app = createApp(VideoRatingsInject, {
		...videoData,
		context,
		readOnly
	});

	app.mount(el_root);
}
