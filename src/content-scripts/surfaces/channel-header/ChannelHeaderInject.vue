<script setup lang="ts">
	import { computed, onMounted, ref } from 'vue';
	import { ExternalLink } from 'lucide-vue-next';
	import Rating from '@/infrastructure/components/Rating.vue';
	import { useServiceWorkerEvent } from '@/infrastructure/useServiceWorkerEvent';
	import { serviceWorkerClient as swClient } from '@/infrastructure/serviceWorkerClient';
	import type { AuthorReview } from '@/infrastructure/storage';
	import {
		SERVICE_WORKER_NOTIFICATION_TYPES,
		type AuthorReviewChangedPayload
	} from '@/infrastructure/sw-notifications';

	const props = defineProps<{
		alias: string;
	}>();

	const author = ref<AuthorReview | null>(null);
	const hasVideos = computed(() => (author.value?.videoCount ?? 0) > 0);

	const openAuthorOverview = () => {
		swClient.openAuthorOverview(props.alias);
	};

	onMounted(async () => {
		author.value = await swClient.getAuthor(props.alias);
	});

	useServiceWorkerEvent<AuthorReviewChangedPayload>(
		SERVICE_WORKER_NOTIFICATION_TYPES.AUTHOR_REVIEW_CHANGED,
		({ entity, authorAlias }) => {
			if (authorAlias !== props.alias) return;
			author.value = entity;
		}
	);
</script>

<template>
	<div class="channel-header">
		<div v-if="hasVideos" class="author-rating">
			<span v-if="author?.averageRating != null" class="author-average">
				<Rating :model-value="author?.averageRating ?? null" :star-size="24" readonly />
			</span>
			<button class="author-overview" type="button" @click.stop.prevent="openAuthorOverview">
				<ExternalLink :size="18" />
			</button>
		</div>
	</div>
</template>

<style scoped lang="scss">
	.channel-header {
		display: block;
		margin-top: 10px;
	}

	.author-rating {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}

	.author-overview {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		background: none;
		border: none;
		padding: 0;
		cursor: pointer;
		color: #2563eb;

		&:hover {
			color: #1d4ed8;
		}
	}
</style>
