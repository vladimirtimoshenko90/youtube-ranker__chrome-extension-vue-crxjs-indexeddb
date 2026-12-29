<script setup lang="ts">
	import type { AuthorReview } from '@/infrastructure/storage';
	import AuthorListItem from './AuthorListItem.vue';

	defineProps<{
		authors: AuthorReview[];
		selectedAlias?: string | null;
		noMatchQuery?: string | null;
		matchedCount?: number;
	}>();

	const emit = defineEmits<{
		select: [alias: string];
		clear: [];
		'load-more': [];
	}>();
</script>

<template>
	<nav class="author-list" aria-label="Authors">
		<ul class="author-list__items">
			<li v-for="author in authors" :key="author.alias" class="author-list__item">
				<AuthorListItem
					:author="author"
					:selected="author.alias === selectedAlias"
					@select="emit('select', $event)"
				/>
			</li>
		</ul>
		<footer v-if="noMatchQuery && !authors.length" class="author-list__no-match">
			<p>No authors match "{{ noMatchQuery }}"</p>
			<button type="button" class="author-list__clear" @click="emit('clear')">Clear filter</button>
		</footer>
		<footer v-else-if="matchedCount && authors.length < matchedCount" class="author-list__load-more">
			<button type="button" class="author-list__load-more-button" @click="emit('load-more')">
				Load more — {{ authors.length }} of {{ matchedCount }}
			</button>
		</footer>
	</nav>
</template>

<style scoped lang="scss">
	.author-list {
		min-width: 0;
		border: 1px solid #e1e4e9;
		background: rgba(255, 255, 255, 0.55);

		&__items {
			margin: 0;
			padding: 0;
			list-style: none;
		}

		&__no-match {
			padding: 14px 16px;
			border-top: 1px solid #e1e4e9;
			color: #737b88;
			font-size: 0.82rem;
		}

		&__no-match p {
			margin: 0 0 8px;
		}

		&__clear {
			padding: 0;
			border: 0;
			background: transparent;
			color: #2f66b3;
			cursor: pointer;
			font: inherit;
		}

		&__load-more {
			padding: 10px 16px;
			border-top: 1px solid #e1e4e9;
		}

		&__load-more-button {
			width: 100%;
			padding: 8px 10px;
			border: 1px solid #d6dae1;
			border-radius: 6px;
			background: #fff;
			color: #303945;
			cursor: pointer;
			font: inherit;
		}
	}
</style>
