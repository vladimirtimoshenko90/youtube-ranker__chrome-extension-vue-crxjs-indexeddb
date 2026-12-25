<script setup lang="ts">
	import type { VideoReview } from '@/infrastructure/storage';
	import VideoReviewRow from './VideoReviewRow.vue';

	defineProps<{ reviews: VideoReview[] }>();
	const emit = defineEmits<{ 'delete-review': [videoId: string] }>();
</script>

<template>
	<div class="review-list">
		<VideoReviewRow
			v-for="review in reviews"
			:key="review.id"
			:review="review"
			@delete="emit('delete-review', review.id)"
		/>
	</div>
</template>

<style scoped lang="scss">
	.review-list {
		display: flex;
		flex-direction: column;
		border-top: 1px solid #e8eaee;
	}
</style>
