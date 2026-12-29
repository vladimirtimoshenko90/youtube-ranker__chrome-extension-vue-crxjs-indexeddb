<script setup lang="ts">
	import type { AuthorReview, VideoReview } from '@/infrastructure/storage';
	import { serviceWorkerClient as swClient } from '@/infrastructure/serviceWorkerClient';
	import Rating from '@/infrastructure/components/Rating.vue';
	import { Trash2 } from 'lucide-vue-next';
	import { ref, watch } from 'vue';
	import AuthorAvatar from './AuthorAvatar.vue';
	import VideoReviewsTable from './VideoReviewsTable.vue';

	const props = defineProps<{ author: AuthorReview }>();
	const emit = defineEmits<{
		'author-updated': [alias: string, author: AuthorReview | null];
	}>();

	const videos = ref<VideoReview[]>([]);
	const videosLoading = ref(false);
	let videoRequest = 0;

	watch(
		() => [props.author.alias, props.author.videoCount] as const,
		async ([alias]) => {
			const request = ++videoRequest;
			videosLoading.value = true;
			videos.value = [];

			try {
				const loadedVideos = await swClient.getVideosByAuthor(alias);
				if (request === videoRequest) videos.value = loadedVideos;
			} finally {
				if (request === videoRequest) videosLoading.value = false;
			}
		},
		{ immediate: true }
	);

	function channelUrl(alias: string) {
		return `https://www.youtube.com/@${alias.replace(/^@/, '')}`;
	}

	async function onDeleteAuthor() {
		const count = props.author.videoCount;
		if (
			confirm(
				`Remove "${props.author.name}" (${count} video${count !== 1 ? 's' : ''})?\n` +
					`Sole-owned videos will be deleted; shared collab videos stay for other authors.\n` +
					`This cannot be undone.`
			)
		) {
			await swClient.deleteAuthor(props.author.alias);
			emit('author-updated', props.author.alias, null);
		}
	}

	async function onDeleteReview(videoId: string) {
		await swClient.deleteVideoReview(videoId);

		const updated = await swClient.getAuthor(props.author.alias);
		if (!updated || updated.videoCount === 0) {
			emit('author-updated', props.author.alias, null);
		} else {
			emit('author-updated', props.author.alias, updated);
			const loadedVideos = await swClient.getVideosByAuthor(props.author.alias);
			videos.value = loadedVideos;
		}
	}
</script>

<template>
	<section class="author-detail">
		<header class="author-detail__header">
			<AuthorAvatar :name="author.name" />
			<div class="author-detail__identity">
				<a class="author-detail__name" :href="channelUrl(author.alias)" target="_blank">
					{{ author.name }}
				</a>
				<span class="author-detail__alias">@{{ author.alias }}</span>
				<span class="author-detail__count">
					{{ author.videoCount }} video{{ author.videoCount !== 1 ? 's' : '' }}
				</span>
			</div>
			<Rating
				v-if="typeof author.averageRating === 'number'"
				class="author-detail__rating"
				:modelValue="author.averageRating"
				:readonly="true"
				:starSize="20"
			/>
			<button class="delete-btn author-detail__delete" aria-label="Delete author" @click="onDeleteAuthor">
				<Trash2 :size="14" />
			</button>
		</header>

		<div class="author-detail__videos">
			<p v-if="videosLoading" class="author-detail__loading">Loading videos…</p>
			<VideoReviewsTable v-else :reviews="videos" @delete-review="onDeleteReview" />
		</div>
	</section>
</template>

<style scoped lang="scss">
	.author-detail {
		min-width: 0;
		border: 1px solid #e1e4e9;
		background: rgba(255, 255, 255, 0.55);

		&__header {
			display: flex;
			align-items: center;
			gap: 14px;
			min-height: 76px;
			padding: 14px 18px;
			border-bottom: 1px solid #e1e4e9;
		}

		&__identity {
			min-width: 0;
			display: flex;
			flex-direction: column;
			gap: 5px;
		}

		&__name {
			color: #303945;
			font-size: 1rem;
			font-weight: 600;
			text-decoration: none;

			&:hover {
				text-decoration: underline;
			}
		}

		&__alias {
			overflow: hidden;
			color: #858d9a;
			font-size: 0.78rem;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		&__count {
			color: #737b88;
			font-size: 0.78rem;
		}

		&__rating {
			margin-left: auto;
		}

		&__delete {
			margin-left: auto;
		}

		&__rating + &__delete {
			margin-left: 0;
		}

		&__videos {
			padding: 0 16px;
		}

		&__loading {
			margin: 0;
			padding: 18px 0;
			color: #737b88;
			font-size: 0.85rem;
		}
	}
</style>
