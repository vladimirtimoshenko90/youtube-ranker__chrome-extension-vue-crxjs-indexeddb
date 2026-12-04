<script setup lang="ts">
	import { RatingData } from '@/infrastructure/common/rating-data';
	import VideoRatings from '@/infrastructure/components/VideoRatings.vue';
	import { useServiceWorkerEvent } from '@/infrastructure/useServiceWorkerEvent';
	import { serviceWorkerClient as swClient } from '@/infrastructure/serviceWorkerClient';
	import type { AuthorInput, AuthorReview, VideoReview } from '@/infrastructure/storage';
	import { SERVICE_WORKER_NOTIFICATION_TYPES } from '@/service-worker/broadcast-events/notification-types';
	import type { AuthorReviewChangedPayload } from '@/service-worker/broadcast-events/notification-types';
	import { ref, onMounted } from 'vue';

	export type RatingsInjectContext = 'home' | 'search' | 'watch-main' | 'watch-sidebar' | 'channel';

	const props = defineProps<{
		context: RatingsInjectContext;
		readOnly: boolean;
		videoId: string;
		videoTitle: string;
		authors: AuthorInput[];
	}>();

	const video = ref<VideoReview | null>(null);
	const authors = ref<AuthorReview[]>([]);

	async function loadVideo() {
		video.value = await swClient.getVideo(props.videoId);
	}

	async function loadAuthors() {
		authors.value = (
			await Promise.all(props.authors.map((author) => swClient.getAuthor(author.id)))
		).filter((review) => review) as AuthorReview[];
	}

	const handleUpdateRating = async (updatedRating: RatingData) => {
		await swClient.rateVideo(
			{ ...updatedRating, id: props.videoId, title: props.videoTitle },
			props.authors
		);
		void loadVideo();
		void loadAuthors();
	};

	const handleDeleteRating = async () => {
		if (!confirm(`Remove your rating for "${props.videoTitle}"?`)) return;
		await swClient.deleteVideoReview(props.videoId);
		video.value = null;
		void loadAuthors();
	};

	onMounted(() => {
		void loadVideo();
		void loadAuthors();
	});

	useServiceWorkerEvent<AuthorReviewChangedPayload>(
		SERVICE_WORKER_NOTIFICATION_TYPES.AUTHOR_REVIEW_CHANGED,
		({ entity, authorId }) => {
			if (!props.authors.some((a) => a.id === authorId)) return;
			authors.value = entity
				? [...authors.value.filter((a) => a.id !== authorId), entity]
				: authors.value.filter((a) => a.id !== authorId);
		}
	);
</script>

<template>
	<div :class="`rating-root rating-root__${props.context}`" @click.stop.prevent="() => {}">
		<VideoRatings
			:video="video"
			:authors="authors"
			:readOnly="props.readOnly"
			@updateRating="handleUpdateRating"
			@deleteRating="handleDeleteRating"
		/>
	</div>
</template>

<style scoped lang="scss">
	.rating-root {
		position: absolute;
		top: 0;
		z-index: 1100;
		background: rgba(255, 255, 255, 0.75);

		&.rating-root__home {
			right: 0;
		}
		&.rating-root__search {
			left: 0;
		}
		&.rating-root__watch-main {
			right: 0;
		}
		&.rating-root__watch-sidebar {
			right: 0;
		}
		&.rating-root__channel {
			left: 0;
		}
	}
</style>
