<script setup lang="ts">
	import type { AuthorReview } from '@/infrastructure/storage';
	import { serviceWorkerClient as swClient } from '@/infrastructure/serviceWorkerClient';
	import { urlUtils } from '@/infrastructure/utils/urlUtils';
	import { ref, onMounted } from 'vue';
	import AuthorCard from '../__shared/AuthorCard.vue';
	import AuthorNotFound from './AuthorNotFound.vue';
	import LoadingState from '../__shared/LoadingState.vue';

	const authorId = ref<string | null>();
	const author = ref<AuthorReview | null>(null);
	const loading = ref(true);

	onMounted(async () => {
		authorId.value = urlUtils.queryParam('authorId');

		if (authorId.value) {
			author.value = await swClient.getAuthor(authorId.value);
		}

		loading.value = false;
	});

	function onAuthorUpdated(_authorId: string, updated: AuthorReview | null) {
		author.value = updated;
	}
</script>

<template>
	<div class="page">
		<LoadingState v-if="loading" />

		<AuthorNotFound v-else-if="!author" :author-id="authorId" />

		<AuthorCard
			v-else
			:author="author"
			:always-expanded="true"
			@author-updated="onAuthorUpdated"
		/>
	</div>
</template>

<style scoped lang="scss"></style>
