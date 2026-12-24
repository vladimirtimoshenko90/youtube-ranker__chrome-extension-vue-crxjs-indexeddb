<script setup lang="ts">
	import { ref } from 'vue';
	import { MinusCircle, Trash2 } from 'lucide-vue-next';
	import RatingModal from './RatingModal.vue';
	import Rating from './Rating.vue';
	import type { RatingData } from '../common/rating-data';
	import type { AuthorReview, VideoReview } from '../storage';
	import { serviceWorkerClient as swClient } from '../serviceWorkerClient';

	const props = defineProps<{
		video: VideoReview | null;
		authors: AuthorReview[];
		readOnly?: boolean;
		compact?: boolean;
	}>();

	const emit = defineEmits<{
		updateRating: [data: RatingData];
		deleteRating: [];
	}>();

	const isModalOpen = ref(false);

	const handleSaveRating = (data: RatingData) => {
		emit('updateRating', data);
	};

	const openAuthorOverview = (alias: string) => {
		swClient.openAuthorOverview(alias);
	};
</script>

<template>
	<div
		:class="['video-metrics', { 'video-metrics--compact': props.compact }]"
		@click="!props.readOnly && (isModalOpen = true)"
	>
		<span v-if="!video" class="rate-prompt">{{ props.readOnly ? 'not rated yet' : 'Rate video?' }}</span>
		<span class="skipped" v-else-if="video.skipped">
			<MinusCircle :size="14" />
			<span class="skipped__text">not relevant</span>
			<button v-if="!props.readOnly" class="delete-btn" @click.stop.prevent="emit('deleteRating')">
				<Trash2 :size="18" />
			</button>
		</span>
		<span v-else class="rating-row">
			<Rating :model-value="video.rating" :star-size="props.compact ? 14 : 24" readonly />
			<button v-if="!props.readOnly" class="delete-btn" @click.stop.prevent="emit('deleteRating')">
				<Trash2 :size="18" />
			</button>
		</span>

		<p v-if="video?.comment" class="comment">{{ video.comment }}</p>

		<div class="author-ratings">
			<div v-for="author in authors.filter((a) => a.averageRating)" :key="author.alias" class="author-rating">
				<Rating :model-value="author.averageRating" :star-size="15" readonly />
				<button class="author-link" @click.stop.prevent="openAuthorOverview(author.alias)">
					{{ author.name }}
				</button>
			</div>
		</div>
	</div>

	<RatingModal
		:is-open="isModalOpen"
		title="Update Rating"
		:data="video"
		@close="isModalOpen = false"
		@save="handleSaveRating"
	/>
</template>

<style scoped lang="scss">
	.video-metrics {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
		padding: 6px 10px;
		font-size: 15px;
		color: #222;
		cursor: pointer;

		&.video-metrics--compact {
			gap: 2px;
			padding: 2px 3px;
			font-size: 11px;

			.rate-prompt {
				font-size: 14px;
			}
		}

		.rating-row {
			display: inline-flex;
			align-items: center;
			gap: 6px;
		}

		.delete-btn {
			display: flex;
			background: none;
			border: none;
			padding: 2px;
			cursor: pointer;
			color: #7e0707;
			&:hover {
				color: #dc2626;
			}
		}

		.rate-prompt {
			font-size: 18px;
		}

		.skipped {
			display: inline-flex;
			align-items: center;
			gap: 4px;
			color: #dc2626;
			font-weight: 700;
			border: 2px solid rgba(220, 38, 38, 0.4);
			padding: 2px 7px 2px 5px;
			border-radius: 20px;

			&__text {
				font-size: 14px;
			}
		}

		.comment {
			margin: 0;
			color: #333;
			font-size: 13px;
			font-weight: 400;
			line-height: 1.4;
			max-width: 200px;
			max-height: 50px;
			overflow: hidden;
			word-break: break-word;
			text-align: center;
		}

		.author-ratings {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 4px;
		}

		.author-rating {
			display: flex;
			align-items: center;
			gap: 5px;
		}

		.author-link {
			background: none;
			border: none;
			padding: 0;
			font: inherit;
			cursor: pointer;
			color: #2563eb;
			text-decoration: underline;
			&:hover {
				color: #1d4ed8;
				text-decoration: none;
			}
		}
	}
</style>
