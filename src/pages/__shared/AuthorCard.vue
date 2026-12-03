<script setup lang="ts">
	import type { AuthorReview, VideoReview } from '@/infrastructure/storage';
	import { serviceWorkerClient as swClient } from '@/infrastructure/serviceWorkerClient';
	import Rating from '@/infrastructure/components/Rating.vue';
	import ExpandToggle from '@/infrastructure/components/ExpandToggle.vue';
	import { Trash2 } from 'lucide-vue-next';
	import VideoReviewsTable from './VideoReviewsTable.vue';
	import { ref, computed, watch } from 'vue';

	const props = defineProps<{ author: AuthorReview; alwaysExpanded?: boolean }>();
	const emit = defineEmits<{
		'author-updated': [authorId: string, author: AuthorReview | null];
	}>();

	const expanded = ref(false);
	const videos = ref<VideoReview[]>([]);
	const videosLoading = ref(false);

	const channelUrl = computed(() => {
		if (props.author.alias) {
			const alias = props.author.alias.replace(/^@/, '');
			return `https://www.youtube.com/@${alias}`;
		}
		return `https://www.youtube.com/channel/${props.author.id}`;
	});

	async function loadVideos() {
		videosLoading.value = true;
		try {
			videos.value = await swClient.getVideosByAuthor(props.author.id);
		} finally {
			videosLoading.value = false;
		}
	}

	watch(
		() => [expanded.value, props.alwaysExpanded, props.author.id, props.author.videoCount] as const,
		([isExpanded, always]) => {
			if (always || isExpanded) {
				void loadVideos();
			}
		},
		{ immediate: true }
	);

	async function onDeleteAuthor() {
		const count = props.author.videoCount;
		if (
			confirm(
				`Remove "${props.author.name}" (${count} video${count !== 1 ? 's' : ''})?\n` +
					`Sole-owned videos will be deleted; shared collab videos stay for other authors.\n` +
					`This cannot be undone.`
			)
		) {
			await swClient.deleteAuthor(props.author.id);
			emit('author-updated', props.author.id, null);
		}
	}

	async function onDeleteReview(videoId: string) {
		await swClient.deleteVideoReview(videoId);

		const updated = await swClient.getAuthor(props.author.id);
		if (!updated || updated.videoCount === 0) {
			emit('author-updated', props.author.id, null);
		} else {
			emit('author-updated', props.author.id, updated);
			void loadVideos();
		}
	}
</script>

<template>
	<div class="author-card">
		<div
			class="author-card__header"
			:class="{ 'author-card__header--static': alwaysExpanded }"
			@click="!alwaysExpanded && (expanded = !expanded)"
		>
			<ExpandToggle v-if="!alwaysExpanded" :expanded="expanded" />

			<a class="author-card__name" :href="channelUrl" target="_blank" @click.stop>
				{{ author.name }}
			</a>
			<span class="secondary-url">{{ channelUrl }}</span>

			<div class="author-card__details">
				<span class="author-card__count">
					{{ author.videoCount }} video{{ author.videoCount !== 1 ? 's' : '' }}
				</span>
				<Rating
					v-if="author.averageRating !== null"
					:modelValue="author.averageRating"
					:readonly="true"
					:starSize="20"
				/>
				<button class="delete-btn" @click.stop="onDeleteAuthor">
					<Trash2 :size="14" />
				</button>
			</div>
		</div>

		<div v-if="alwaysExpanded || expanded" class="author-card__body">
			<hr class="author-card__divider" />
			<p v-if="videosLoading" class="author-card__loading">Loading videos…</p>
			<VideoReviewsTable v-else :reviews="videos" @delete-review="onDeleteReview" />
		</div>
	</div>
</template>

<style scoped lang="scss">
	.author-card {
		background: #fff;
		border-radius: 12px;
		border: 1px solid rgba(0, 0, 0, 0.06);
		box-shadow:
			0 1px 2px rgba(0, 0, 0, 0.04),
			0 4px 12px rgba(0, 0, 0, 0.03);
		overflow: hidden;
		transition: box-shadow 0.2s ease;

		&:hover {
			box-shadow:
				0 2px 4px rgba(0, 0, 0, 0.06),
				0 6px 16px rgba(0, 0, 0, 0.04);
		}

		&__header {
			display: flex;
			align-items: center;
			gap: 10px;
			padding: 16px 24px;
			cursor: pointer;
			user-select: none;
			transition: background 0.15s;

			&:hover {
				background: #f8f9fa;
			}

			&--static {
				cursor: default;
				&:hover {
					background: transparent;
				}
			}
		}

		&__name {
			font-weight: 600;
			font-size: 0.95rem;
			color: #2563eb;
			text-decoration: none;
			letter-spacing: -0.01em;

			&:hover {
				color: #1d4ed8;
				text-decoration: underline;
			}
		}

		&__details {
			margin-left: auto;
			display: flex;
			align-items: center;
			gap: 12px;
		}

		&__count {
			font-size: 0.8rem;
			color: #8b95a5;
			background: #f0f2f5;
			padding: 3px 10px;
			border-radius: 20px;
			white-space: nowrap;
			font-weight: 500;
		}

		&__body {
			padding: 0 24px;
		}

		&__divider {
			border: none;
			border-top: 1px solid #f0f1f3;
			margin: 0 0 4px;
		}

		&__loading {
			margin: 0;
			padding: 14px 0;
			color: #8b95a5;
			font-size: 0.85rem;
		}
	}
</style>
