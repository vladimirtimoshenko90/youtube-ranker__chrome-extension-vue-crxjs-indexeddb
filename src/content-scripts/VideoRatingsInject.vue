<script setup lang="ts">
	import { RatingData } from '@/infrastructure/common/rating-data';
	import VideoRatings from '@/infrastructure/components/VideoRatings.vue';
	import { useServiceWorkerEvent } from '@/infrastructure/useServiceWorkerEvent';
	import { serviceWorkerClient as swClient } from '@/infrastructure/serviceWorkerClient';
	import type { AuthorReview, VideoReview } from '@/infrastructure/storage';
	import {
		SERVICE_WORKER_NOTIFICATION_TYPES,
		type AuthorReviewChangedPayload,
		type VideoReviewChangedPayload
	} from '@/infrastructure/sw-notifications';
	import type { ScrapedVideoData } from './shared/ScrapedVideoData';
	import { ref, onMounted } from 'vue';

	export type RatingsInjectContext =
		'home' | 'search' | 'watch-main' | 'watch-sidebar' | 'watch-playlist' | 'playlist' | 'channel' | 'history';

	const props = defineProps<{
		context: RatingsInjectContext;
		readOnly: boolean;
		hideAuthors: boolean;
		data: ScrapedVideoData;
	}>();

	const video = ref<VideoReview | null>(null);
	const authors = ref<AuthorReview[]>([]);

	async function loadVideo() {
		video.value = await swClient.getVideo(props.data.videoId);
	}

	async function loadAuthors() {
		authors.value = (
			await Promise.all(props.data.authors.map((author) => swClient.getAuthor(author.alias)))
		).filter((review) => review) as AuthorReview[];
	}

	const handleUpdateRating = async (updatedRating: RatingData) => {
		await swClient.rateVideo(
			{ ...updatedRating, id: props.data.videoId, title: props.data.videoTitle },
			props.data.authors.map(({ alias, name }) => ({ alias, name }))
		);
		void loadVideo();
		if (!props.hideAuthors) void loadAuthors();
	};

	const handleDeleteRating = async () => {
		if (!confirm(`Remove your rating for "${props.data.videoTitle}"?`)) return;
		await swClient.deleteVideoReview(props.data.videoId);
		video.value = null;
		if (!props.hideAuthors) void loadAuthors();
	};

	onMounted(() => {
		void loadVideo();
		if (!props.hideAuthors) void loadAuthors();
	});

	useServiceWorkerEvent<AuthorReviewChangedPayload>(
		SERVICE_WORKER_NOTIFICATION_TYPES.AUTHOR_REVIEW_CHANGED,
		({ entity, authorAlias }) => {
			if (props.hideAuthors) return;
			if (!props.data.authors.some((a) => a.alias === authorAlias)) return;
			authors.value = entity
				? [...authors.value.filter((a) => a.alias !== authorAlias), entity]
				: authors.value.filter((a) => a.alias !== authorAlias);
		}
	);

	useServiceWorkerEvent<VideoReviewChangedPayload>(
		SERVICE_WORKER_NOTIFICATION_TYPES.VIDEO_REVIEW_CHANGED,
		({ entity, videoId }) => {
			if (videoId === props.data.videoId) video.value = entity;
		}
	);
</script>

<template>
	<div :class="`rating-root rating-root__${props.context}`" @click.stop.prevent="() => {}">
		<VideoRatings
			:video="video"
			:authors="authors"
			:readOnly="props.readOnly"
			:compact="props.context === 'watch-playlist'"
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
		&.rating-root__history {
			right: 0;
		}
		&.rating-root__watch-playlist {
			right: 0;
		}
		&.rating-root__playlist {
			right: 0;
		}
		&.rating-root__channel {
			left: 0;
		}
	}
</style>
