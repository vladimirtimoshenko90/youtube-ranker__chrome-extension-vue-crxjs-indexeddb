<script setup lang="ts">
	import type { AuthorReview } from '@/infrastructure/storage';
	import AuthorListItem from './AuthorListItem.vue';

	defineProps<{
		authors: AuthorReview[];
		selectedAlias?: string | null;
	}>();

	const emit = defineEmits<{
		select: [alias: string];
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
	}
</style>
