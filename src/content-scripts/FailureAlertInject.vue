<script setup lang="ts">
	import type { ScrapeFailureReason } from './shared/ScrapedVideoData';

	const TOOLTIP_BY_REASON: Record<ScrapeFailureReason, string> = {
		'missing-video-id': 'Missing video id',
		'missing-video-title': 'Missing video title',
		'missing-author': 'Missing author'
	};

	const props = defineProps<{
		reason: ScrapeFailureReason;
	}>();
</script>

<template>
	<div class="inject-failure-alert" :title="TOOLTIP_BY_REASON[props.reason]" @click.stop.prevent="() => {}">!</div>
</template>

<style scoped lang="scss">
	.inject-failure-alert {
		position: absolute;
		top: 0;
		right: 0;
		z-index: 1100;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 1.1rem;
		height: 1.1rem;
		box-sizing: border-box;
		border-radius: 2px;
		background: #ff0000;
		color: #ffffff;
		font-size: 0.85rem;
		font-weight: 700;
		line-height: 1;
		cursor: help;
		user-select: none;
	}
</style>
