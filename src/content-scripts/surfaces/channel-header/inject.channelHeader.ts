import ChannelHeaderInject from './ChannelHeaderInject.vue';
import { scrapeAuthorFromChannelHeader } from '../../shared/scrape.channelHeader';
import { createApp, type App } from 'vue';

const appsByHost = new WeakMap<Element, App>();

function getInjectionHost(): Element | null {
	return document.querySelector('.channel-header-root');
}

function disposeChannelHeader(): void {
	const el_host = getInjectionHost();
	// Nothing mounted to dispose.
	if (!el_host) return;

	const app = appsByHost.get(el_host);
	app?.unmount();
	appsByHost.delete(el_host);
	el_host.remove();
}

/**
 * Channel page header author average: skip when `#page-header` or the live
 * `@handle` is missing, no inject-failure alert, skip remount for the same alias.
 */
export function injectChannelHeader() {
	const el_header = document.querySelector('#page-header');
	const el_injectInto = el_header?.querySelector('.ytPageHeaderViewModelContentMetadata') ?? null;
	const author = scrapeAuthorFromChannelHeader();
	// No header, inject point, or scrapable author - dispose any existing header widget and skip inject.
	if (!el_header || !el_injectInto || !author) {
		disposeChannelHeader();
		return;
	}

	// A header widget is already mounted - skip remount for the same alias, otherwise dispose and remount.
	let el_host = getInjectionHost();
	if (el_host) {
		if (el_host.getAttribute('data-author-alias') === author.alias) return;
		disposeChannelHeader();
	}

	// Mount a new header widget for the new alias.
	el_host = document.createElement('div');
	el_host.className = 'channel-header-root';
	el_host.setAttribute('data-author-alias', author.alias);
	el_injectInto.appendChild(el_host);

	const app = createApp(ChannelHeaderInject, { alias: author.alias });
	appsByHost.set(el_host, app);
	app.mount(el_host);
}
