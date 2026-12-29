<script setup lang="ts">
	import type { AuthorReview } from '@/infrastructure/storage';
	import Rating from '@/infrastructure/components/Rating.vue';
	import AuthorAvatar from './AuthorAvatar.vue';

	const props = defineProps<{
		author: AuthorReview;
		selected?: boolean;
	}>();

	const emit = defineEmits<{
		select: [alias: string];
	}>();
</script>

<template>
	<button
		type="button"
		class="author-list-item"
		:class="{ 'author-list-item--selected': selected }"
		:aria-pressed="selected"
		@click="emit('select', props.author.alias)"
	>
		<AuthorAvatar :name="author.name" />
		<span class="author-list-item__identity">
			<span class="author-list-item__name">{{ author.name }}</span>
			<span class="author-list-item__meta">
				<span class="author-list-item__alias">@{{ author.alias }}</span>
				<span class="author-list-item__count"
					>{{ author.videoCount }} video{{ author.videoCount !== 1 ? 's' : '' }}</span
				>
			</span>
		</span>
		<Rating
			v-if="typeof author.averageRating === 'number'"
			class="author-list-item__rating"
			:modelValue="author.averageRating"
			:readonly="true"
			:starSize="16"
		/>
	</button>
</template>

<style scoped lang="scss">
	.author-list-item {
		width: 100%;
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 12px;
		border: 0;
		border-bottom: 1px solid #e8eaee;
		background: transparent;
		color: inherit;
		text-align: left;
		cursor: pointer;
		transition: background 0.15s ease;

		&:hover,
		&--selected {
			background: #f0f2f5;
		}

		&:focus-visible {
			outline: 2px solid #7d8ba0;
			outline-offset: -2px;
		}

		&__identity {
			min-width: 0;
			display: flex;
			flex: 1;
			flex-direction: column;
			gap: 4px;
		}

		&__name {
			overflow: hidden;
			color: #303945;
			font-size: 0.88rem;
			font-weight: 600;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		&__meta {
			min-width: 0;
			display: flex;
			align-items: center;
			gap: 8px;
		}

		&__alias {
			overflow: hidden;
			color: #858d9a;
			font-size: 0.75rem;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		&__count {
			flex: 0 0 auto;
			color: #737b88;
			font-size: 0.75rem;
		}

		&__rating {
			flex: 0 0 auto;
		}
	}
</style>
