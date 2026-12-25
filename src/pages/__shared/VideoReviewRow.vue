<script setup lang="ts">
	import type { VideoReview } from '@/infrastructure/storage';
	import Rating from '@/infrastructure/components/Rating.vue';
	import { Trash2, XCircle } from 'lucide-vue-next';
	import { formatDate } from '@/infrastructure/utils/dateUtils';
	import { computed } from 'vue';

	const props = defineProps<{ review: VideoReview }>();
	const emit = defineEmits<{ delete: [] }>();

	const watchUrl = computed(() => `https://www.youtube.com/watch?v=${props.review.id}`);

	function onDelete() {
		if (confirm(`Remove review for "${props.review.title}"?\nThis cannot be undone.`)) {
			emit('delete');
		}
	}
</script>

<template>
	<div class="review-row">
		<div class="review-row__video">
			<a :href="watchUrl" target="_blank" class="review-row__link">{{ review.title }}</a>
		</div>

		<div class="review-row__info">
			<div class="review-row__rating">
				<Rating v-if="review.rating" :modelValue="review.rating" :readonly="true" :starSize="15" />
				<span v-else-if="review.skipped" class="review-row__skipped">
					<XCircle :size="13" />
					not relevant
				</span>
			</div>
			<p v-if="review.comment" class="review-row__comment">{{ review.comment }}</p>
			<span v-if="review.lastUpdated" class="review-row__date">
				{{ formatDate(review.lastUpdated) }}
			</span>
		</div>

		<button class="delete-btn" @click="onDelete">
			<Trash2 :size="14" />
		</button>
	</div>
</template>

<style scoped lang="scss">
	.review-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(150px, 220px) auto;
		align-items: center;
		gap: 20px;
		padding: 14px 10px;
		border-bottom: 1px solid #e8eaee;
		transition: background 0.12s ease;

		&:last-child {
			border-bottom: none;
		}

		&:hover {
			background: rgba(255, 255, 255, 0.55);
		}

		&__video {
			flex: 1;
			min-width: 0;
		}

		&__link {
			color: #3d5d83;
			text-decoration: none;
			font-size: 0.86rem;
			line-height: 1.5;
			overflow-wrap: anywhere;

			&:hover {
				color: #29496e;
				text-decoration: underline;
			}
		}

		&__info {
			display: flex;
			flex-direction: column;
			align-items: flex-start;
			gap: 5px;
		}

		&__rating {
			display: flex;
			align-items: center;
		}

		&__skipped {
			display: inline-flex;
			align-items: center;
			gap: 5px;
			color: #737b88;
			font-size: 0.78rem;
			font-weight: 500;
		}

		&__comment {
			margin: 0;
			color: #586170;
			font-size: 0.8rem;
			line-height: 1.45;
		}

		&__date {
			color: #858d9a;
			font-size: 0.72rem;
		}

		.delete-btn {
			flex-shrink: 0;
			align-self: center;
		}
	}

	@media (max-width: 640px) {
		.review-row {
			grid-template-columns: minmax(0, 1fr) auto;
			gap: 8px 12px;

			&__video {
				grid-column: 1;
			}

			&__info {
				grid-column: 1;
				grid-row: 2;
			}

			.delete-btn {
				grid-column: 2;
				grid-row: 1;
			}
		}
	}
</style>
