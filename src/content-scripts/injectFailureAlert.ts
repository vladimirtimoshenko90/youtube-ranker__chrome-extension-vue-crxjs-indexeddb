import FailureAlertInject from './FailureAlertInject.vue';
import type { ScrapeFailureReason } from './shared/ScrapedVideoData';
import { createApp, type App } from 'vue';

/** Marker on the mount host — distinct from ratings `.rating-root`. */
export const INJECT_FAILURE_ALERT_CLASS = 'inject-failure-alert-root';

const appsByHost = new WeakMap<Element, App>();

function findAlertHost(el_injectInto: Element): Element | null {
	return el_injectInto.querySelector(`:scope > .${INJECT_FAILURE_ALERT_CLASS}`);
}

/**
 * Mount (or refresh) the inject-failure alert under inject-into.
 * Same reason already mounted → no-op; different reason → remount.
 */
export function injectFailureAlert(el_injectInto: Element, reason: ScrapeFailureReason): void {
	const existing = findAlertHost(el_injectInto);
	if (existing) {
		if (existing.getAttribute('data-reason') === reason) return;
		removeInjectFailureAlert(el_injectInto);
	}

	const el_host = document.createElement('div');
	el_host.className = INJECT_FAILURE_ALERT_CLASS;
	el_host.setAttribute('data-reason', reason);
	el_injectInto.appendChild(el_host);

	const app = createApp(FailureAlertInject, { reason });
	appsByHost.set(el_host, app);
	app.mount(el_host);
}

/** Unmount Vue app (if any) and remove the failure-alert host under inject-into. */
export function removeInjectFailureAlert(el_injectInto: Element): void {
	const el_host = findAlertHost(el_injectInto);
	if (!el_host) return;

	const app = appsByHost.get(el_host);
	app?.unmount();
	appsByHost.delete(el_host);
	el_host.remove();
}
