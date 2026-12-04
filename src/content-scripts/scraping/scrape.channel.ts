import type { AuthorInput } from '@/infrastructure/storage';
import type { ScrapedVideoData } from './ScrapedVideoData';
import { aliasFromPath, authorFromChannelAnchor, pageChannelId, videoFromAnchor } from './utils';

/** Channel videos tab lockup. Requires author id (card link and/or page channelId). */
export function scrapeChannelCard(el_video: Element): ScrapedVideoData | null {
	const video = videoFromAnchor(el_video.querySelector('a.ytLockupMetadataViewModelTitle'));
	if (!video) return null;

	const pageAuthorId = pageChannelId();
	const el_authorLink = el_video.querySelector('.ytContentMetadataViewModelMetadataRow a');

	let author: AuthorInput | null = authorFromChannelAnchor(el_authorLink, pageAuthorId);
	if (!author && pageAuthorId) {
		const name =
			el_authorLink?.textContent?.trim() ||
			document.querySelector('#channel-name, #page-header yt-formatted-string')?.textContent?.trim() ||
			'';
		if (name) {
			author = {
				id: pageAuthorId,
				name,
				alias: aliasFromPath(window.location.pathname) ?? aliasFromPath(el_authorLink?.getAttribute('href'))
			};
		}
	}
	if (!author) return null;

	return { ...video, authors: [author] };
}
