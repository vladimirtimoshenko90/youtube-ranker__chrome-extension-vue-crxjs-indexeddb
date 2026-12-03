<script setup lang="ts">
	import type { AuthorReview } from '@/infrastructure/storage';
	import { serviceWorkerClient as swClient } from '@/infrastructure/serviceWorkerClient';
	import { ref, computed, onMounted } from 'vue';
	import AuthorCard from '../__shared/AuthorCard.vue';
	import LoadingState from '../__shared/LoadingState.vue';
	import NoReviewsYet from './NoReviewsYet.vue';

	const authors = ref<AuthorReview[]>([]);
	const loading = ref(true);

	const sortedAuthors = computed(() =>
		[...authors.value].sort((a, b) => b.lastUpdated - a.lastUpdated)
	);

	onMounted(async () => {
		authors.value = await swClient.listAuthors();
		loading.value = false;
	});

	function onAuthorUpdated(authorId: string, author: AuthorReview | null) {
		if (!author) {
			authors.value = authors.value.filter((a) => a.id !== authorId);
		} else {
			authors.value = authors.value.map((a) => (a.id === authorId ? author : a));
		}
	}
</script>

<template>
	<div class="page">
		<LoadingState v-if="loading" />

		<NoReviewsYet v-else-if="!sortedAuthors.length" />

		<div v-else class="author-list">
			<AuthorCard
				v-for="author in sortedAuthors"
				:key="author.id"
				:author="author"
				@author-updated="onAuthorUpdated"
			/>
		</div>
	</div>
</template>

<style scoped lang="scss">
	.author-card + .author-card {
		margin-top: 12px;
	}
</style>
