<script setup lang="ts">
	import type { AuthorReview } from '@/infrastructure/storage';
	import { serviceWorkerClient as swClient } from '@/infrastructure/serviceWorkerClient';
	import { ref, computed, onMounted } from 'vue';
	import AuthorDetail from '../__shared/AuthorDetail.vue';
	import AuthorList from '../__shared/AuthorList.vue';
	import LoadingState from '../__shared/LoadingState.vue';
	import NoReviewsYet from './NoReviewsYet.vue';

	const authors = ref<AuthorReview[]>([]);
	const loading = ref(true);
	const selectedAlias = ref<string | null>(null);

	const sortedAuthors = computed(() => [...authors.value].sort((a, b) => b.lastUpdated - a.lastUpdated));
	const selectedAuthor = computed(
		() => sortedAuthors.value.find((author) => author.alias === selectedAlias.value) ?? null
	);

	onMounted(async () => {
		authors.value = await swClient.listAuthors();
		selectedAlias.value = sortedAuthors.value[0]?.alias ?? null;
		loading.value = false;
	});

	function onSelectAuthor(alias: string) {
		selectedAlias.value = alias;
	}

	function onAuthorUpdated(alias: string, author: AuthorReview | null) {
		if (!author) {
			authors.value = authors.value.filter((a) => a.alias !== alias);
			if (selectedAlias.value === alias) selectedAlias.value = sortedAuthors.value[0]?.alias ?? null;
		} else {
			authors.value = authors.value.map((a) => (a.alias === alias ? author : a));
		}
	}
</script>

<template>
	<div class="page">
		<LoadingState v-if="loading" />

		<NoReviewsYet v-else-if="!sortedAuthors.length" />

		<div v-else class="overview">
			<header class="overview__header">
				<div>
					<h1 class="overview__title">Overview</h1>
					<p class="overview__author-count">
						{{ sortedAuthors.length }} author{{ sortedAuthors.length !== 1 ? 's' : '' }}
					</p>
				</div>
			</header>
			<div class="overview__toolbar" aria-hidden="true"></div>
			<div class="overview__panes">
				<AuthorList
					class="overview__list"
					:authors="sortedAuthors"
					:selectedAlias="selectedAlias"
					@select="onSelectAuthor"
				/>
				<AuthorDetail
					v-if="selectedAuthor"
					class="overview__detail"
					:author="selectedAuthor"
					@author-updated="onAuthorUpdated"
				/>
			</div>
		</div>
	</div>
</template>

<style scoped lang="scss">
	.overview {
		&__header {
			display: flex;
			align-items: center;
			justify-content: space-between;
			margin-bottom: 10px;
		}

		&__title {
			margin: 0;
			color: #303945;
			font-size: 1.35rem;
			font-weight: 650;
		}

		&__author-count {
			margin: 5px 0 0;
			color: #737b88;
			font-size: 0.82rem;
		}

		&__toolbar {
			min-height: 36px;
			margin-bottom: 12px;
			border-bottom: 1px solid #e1e4e9;
		}

		&__panes {
			display: grid;
			grid-template-columns: minmax(240px, 0.36fr) minmax(0, 1fr);
			align-items: start;
			gap: 18px;
		}

		&__list,
		&__detail {
			min-width: 0;
		}
	}

	@media (max-width: 800px) {
		.overview__panes {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
