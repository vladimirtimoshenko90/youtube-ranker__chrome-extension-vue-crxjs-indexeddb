import { nextTick } from 'vue';

const DEFAULT_TICKS = 5;

/** Let pending promises and Vue re-renders settle after async mounted work. */
export async function flushAsyncRender(ticks = DEFAULT_TICKS): Promise<void> {
	for (let i = 0; i < ticks; i++) {
		await Promise.resolve();
		await nextTick();
	}
}
