<script setup lang="ts">
	import type { ScrapeFailureReason } from './shared/ScrapedVideoData';

	const LABEL_BY_REASON: Record<ScrapeFailureReason, string> = {
		'missing-video-id': 'No video id',
		'missing-video-title': 'No video title',
		'missing-author': 'No author'
	};

	const props = defineProps<{
		reason: ScrapeFailureReason;
	}>();
</script>

<template>
	<div class="inject-failure-alert" @click.stop.prevent="() => {}">
		<svg class="inject-failure-alert__icon" viewBox="0 0 24 24" aria-hidden="true">
			<path class="inject-failure-alert__triangle" d="M12 2.2 22.5 21.2H1.5L12 2.2Z" />
			<rect class="inject-failure-alert__bang-bar" x="11" y="8.2" width="2" height="7.2" rx="0.6" />
			<circle class="inject-failure-alert__bang-dot" cx="12" cy="18.2" r="1.15" />
		</svg>
		<span class="inject-failure-alert__reason">{{ LABEL_BY_REASON[props.reason] }}</span>
	</div>
</template>

<style scoped lang="scss">
	.inject-failure-alert {
		position: absolute;
		top: 0;
		right: 0;
		z-index: 1100;
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 6px;
		box-sizing: border-box;
		width: max-content;
		padding: 7px 9px;
		border: 2px solid #ffffff;
		border-radius: 3px;
		background: #ff0000;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
		color: #ffffff;
		user-select: none;
		pointer-events: auto;

		&__icon {
			display: block;
			width: 28px;
			height: 28px;
			flex-shrink: 0;
		}

		&__triangle {
			fill: #ffe600;
			stroke: #111111;
			stroke-width: 1.1;
			stroke-linejoin: round;
		}

		&__bang-bar,
		&__bang-dot {
			fill: #111111;
		}

		&__reason {
			display: block;
			padding: 0;
			font-size: 11px;
			font-weight: 400;
			line-height: 1.2;
			letter-spacing: 0.01em;
			text-align: left;
			white-space: nowrap;
		}
	}
</style>
