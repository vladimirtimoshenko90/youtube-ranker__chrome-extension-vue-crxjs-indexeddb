<script setup lang="ts">
	import type { AuthorReview } from '@/infrastructure/storage';
	import { serviceWorkerClient as swClient } from '@/infrastructure/serviceWorkerClient';
	import { urlUtils } from '@/infrastructure/utils/urlUtils';
	import { ref, onMounted } from 'vue';
	import AuthorDetail from '../__shared/AuthorDetail.vue';
	import AuthorNotFound from './AuthorNotFound.vue';
	import LoadingState from '../__shared/LoadingState.vue';

	const alias = ref<string | null>();
	const author = ref<AuthorReview | null>(null);
	const loading = ref(true);

	onMounted(async () => {
		alias.value = urlUtils.queryParam('alias');

		if (alias.value) {
			author.value = await swClient.getAuthor(alias.value);
		}

		loading.value = false;
	});

	function onAuthorUpdated(_alias: string, updated: AuthorReview | null) {
		author.value = updated;
	}
</script>

<template>
	<div class="page">
		<LoadingState v-if="loading" />

		<AuthorNotFound v-else-if="!author" :alias="alias" />

		<AuthorDetail v-else :author="author" @author-updated="onAuthorUpdated" />
	</div>
</template>

<style scoped lang="scss"></style>
