import VideoRatingsInject, { RatingsInjectContext } from './VideoRatingsInject.vue';
import { removeInjectFailureAlert } from './injectFailureAlert';

import type { ScrapedVideoData } from './shared/ScrapedVideoData';
import { createApp } from 'vue';

export function injectRatings(
	el_injectInto: Element,
	context: RatingsInjectContext,
	readOnly: boolean,
	hideAuthors: boolean,
	videoData: ScrapedVideoData
): void {
	removeInjectFailureAlert(el_injectInto);

	const el_root = document.createElement('div');
	el_injectInto.appendChild(el_root);

	const app = createApp(VideoRatingsInject, {
		data: videoData,
		context,
		readOnly,
		hideAuthors
	});

	app.mount(el_root);
}
