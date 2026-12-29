<script setup lang="ts">
	import type { AuthorReview } from '@/infrastructure/storage';
	import { serviceWorkerClient as swClient } from '@/infrastructure/serviceWorkerClient';
	import { ref, computed, onMounted, watch } from 'vue';
	import AuthorDetail from '../__shared/AuthorDetail.vue';
	import AuthorList from '../__shared/AuthorList.vue';
	import LoadingState from '../__shared/LoadingState.vue';
	import NoReviewsYet from './NoReviewsYet.vue';

	const PAGE_SIZE = 20;
	const authors = ref<AuthorReview[]>([]);
	const loading = ref(true);
	const selectedAlias = ref<string | null>(null);
	const filterQuery = ref('');
	const revealedCount = ref(PAGE_SIZE);

	const sortedAuthors = computed(() => [...authors.value].sort((a, b) => b.lastUpdated - a.lastUpdated));
	const filteredAuthors = computed(() => {
		const query = filterQuery.value.trim().toLowerCase();
		if (!query) return sortedAuthors.value;

		return sortedAuthors.value.filter((author) => {
			return author.name.toLowerCase().includes(query) || author.alias.toLowerCase().includes(query);
		});
	});
	const filterActive = computed(() => filterQuery.value.trim().length > 0);
	const shownAuthors = computed(() => filteredAuthors.value.slice(0, revealedCount.value));
	const selectedAuthor = computed(
		() =>
			filteredAuthors.value.find((author) => author.alias === selectedAlias.value) ??
			filteredAuthors.value[0] ??
			null
	);

	watch(filterQuery, () => {
		revealedCount.value = PAGE_SIZE;
	});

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
		} else {
			authors.value = authors.value.map((a) => (a.alias === alias ? author : a));
		}
	}

	function clearFilter() {
		filterQuery.value = '';
	}

	function loadMore() {
		revealedCount.value += PAGE_SIZE;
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
						<template v-if="filterActive">
							{{ filteredAuthors.length }} of {{ sortedAuthors.length }} author{{
								sortedAuthors.length !== 1 ? 's' : ''
							}}
						</template>
						<template v-else>
							{{ sortedAuthors.length }} author{{ sortedAuthors.length !== 1 ? 's' : '' }}
						</template>
					</p>
				</div>
			</header>
			<div class="overview__toolbar">
				<label class="overview__filter-label" for="author-filter">Filter authors</label>
				<input
					id="author-filter"
					class="overview__filter"
					type="search"
					v-model="filterQuery"
					placeholder="Filter authors"
				/>
			</div>
			<div class="overview__panes">
				<AuthorList
					class="overview__list"
					:authors="shownAuthors"
					:matchedCount="filteredAuthors.length"
					:selectedAlias="selectedAuthor?.alias ?? null"
					:noMatchQuery="filterActive ? filterQuery.trim() : null"
					@select="onSelectAuthor"
					@clear="clearFilter"
					@load-more="loadMore"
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
			display: flex;
			align-items: center;
			min-height: 36px;
			margin-bottom: 12px;
			border-bottom: 1px solid #e1e4e9;
		}

		&__filter-label {
			position: absolute;
			width: 1px;
			height: 1px;
			padding: 0;
			margin: -1px;
			overflow: hidden;
			clip: rect(0, 0, 0, 0);
			white-space: nowrap;
			border: 0;
		}

		&__filter {
			width: min(280px, 100%);
			height: 32px;
			margin-bottom: 8px;
			padding: 0 10px;
			border: 1px solid #d6dae1;
			border-radius: 6px;
			background: #fff;
			color: #303945;
			font: inherit;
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
