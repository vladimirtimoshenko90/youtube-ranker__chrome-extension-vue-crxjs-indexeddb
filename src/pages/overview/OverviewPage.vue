<script setup lang="ts">
	import type { AuthorReview, DataImportResult } from '@/infrastructure/storage';
	import { serviceWorkerClient as swClient } from '@/infrastructure/serviceWorkerClient';
	import { Download, Upload } from 'lucide-vue-next';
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

	function formatBackupDate(date: Date) {
		const year = String(date.getFullYear()).padStart(4, '0');
		const month = String(date.getMonth() + 1).padStart(2, '0');
		const day = String(date.getDate()).padStart(2, '0');
		return `${year}-${month}-${day}`;
	}

	async function onExport() {
		const envelope = await swClient.exportData();
		const blob = new Blob([JSON.stringify(envelope)], { type: 'application/json' });
		const url = URL.createObjectURL(blob);

		const el_anchor = document.createElement('a');
		el_anchor.href = url;
		el_anchor.download = `youtube-ranker__${formatBackupDate(new Date())}.json`;
		document.body.append(el_anchor);
		el_anchor.click();
		el_anchor.remove();

		URL.revokeObjectURL(url);
	}

	const el_importInput = ref<HTMLInputElement | null>(null);
	const importSummary = ref<string | null>(null);
	const importError = ref<string | null>(null);

	function onImportClick() {
		el_importInput.value?.click();
	}

	async function onImportFilePicked() {
		importSummary.value = null;
		importError.value = null;

		const el_input = el_importInput.value;
		const file = el_input?.files?.[0];
		if (el_input) el_input.value = '';
		if (!file) return;

		let payload: unknown;
		try {
			payload = JSON.parse(await file.text());
		} catch {
			importError.value = 'Invalid backup file: it is not valid JSON.';
			return;
		}

		const confirmed = confirm(
			`Import reviews from "${file.name}"?\n` +
				`Videos new or newer than the local ones are added or updated — existing reviews are not deleted.`
		);
		if (!confirmed) return;

		let result: DataImportResult;
		try {
			result = await swClient.importData(payload);
		} catch (error) {
			importError.value = error instanceof Error ? error.message : 'Import failed.';
			return;
		}

		importSummary.value =
			`Import finished: ${result.added} added, ${result.updated} updated, ` +
			`${result.skipped} skipped, ${result.orphaned} orphaned.`;

		authors.value = await swClient.listAuthors();
	}
</script>

<template>
	<div class="page">
		<LoadingState v-if="loading" />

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
				<p v-if="importSummary" class="overview__import-summary">{{ importSummary }}</p>
				<p v-else-if="importError" class="overview__import-error">{{ importError }}</p>
				<div class="overview__toolbar-actions">
					<button
						type="button"
						class="overview__export"
						title="Export reviews as a JSON backup"
						aria-label="Export reviews as a JSON backup"
						@click="onExport"
					>
						<Download :size="16" />
					</button>
					<input
						ref="el_importInput"
						class="overview__import-input"
						type="file"
						accept="application/json"
						hidden
						@change="onImportFilePicked"
					/>
					<button
						type="button"
						class="overview__import-button"
						title="Import reviews from a JSON backup"
						aria-label="Import reviews from a JSON backup"
						@click="onImportClick"
					>
						<Upload :size="16" />
					</button>
				</div>
			</div>
			<NoReviewsYet v-if="!sortedAuthors.length" />

			<div v-else class="overview__panes">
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
	.page {
		height: 100vh;
		height: 100dvh;
		min-height: 0;
		overflow: hidden;
	}

	.overview {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;

		&__header {
			display: flex;
			align-items: center;
			justify-content: space-between;
			flex-shrink: 0;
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
			flex-shrink: 0;
			min-height: 36px;
			margin-bottom: 12px;
			border-bottom: 1px solid #e1e4e9;
		}

		&__toolbar-actions {
			display: flex;
			align-items: center;
			gap: 8px;
			margin-left: auto;
			margin-bottom: 8px;
		}

		&__export,
		&__import-button {
			display: flex;
			align-items: center;
			justify-content: center;
			width: 32px;
			height: 32px;
			padding: 0;
			border: none;
			border-radius: 6px;
			background: transparent;
			color: #969daa;
			cursor: pointer;
			transition:
				color 0.2s,
				background 0.2s;

			&:hover {
				color: #303945;
				background: rgba(48, 57, 69, 0.08);
			}
		}

		&__import-summary,
		&__import-error {
			margin: 0 12px 8px;
			color: #737b88;
			font-size: 0.82rem;
		}

		&__import-error {
			color: #b54747;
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
			grid-template-rows: minmax(0, 1fr);
			flex: 1;
			min-height: 0;
			align-items: stretch;
			gap: 18px;
		}

		&__list,
		&__detail {
			min-width: 0;
			min-height: 0;
		}

		&__list {
			overflow-y: auto;
			overscroll-behavior: contain;
		}

		&__detail {
			display: flex;
			flex-direction: column;
			overflow: hidden;

			:deep(.author-detail__videos) {
				flex: 1;
				min-height: 0;
				overflow-y: auto;
				overscroll-behavior: contain;
			}
		}
	}

	@media (max-width: 800px) {
		.overview__panes {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: repeat(2, minmax(0, 1fr));
		}
	}
</style>
