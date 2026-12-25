<script setup lang="ts">
	defineProps<{ alias?: string | null }>();
</script>

<template>
	<div class="not-found">
		<span class="not-found__emoji">📭</span>
		<p class="not-found__title">No reviews found</p>
		<p v-if="alias" class="not-found__subtitle">
			There are no saved reviews for <b>{{ alias }}</b>.
		</p>
	</div>
</template>

<style scoped lang="scss">
	.not-found {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 10px;
		min-height: 36vh;
		margin: 0 auto;
		padding: 36px 24px;
		text-align: center;
		color: #737b88;

		&__emoji {
			font-size: 1.8rem;
			line-height: 1;
			user-select: none;
		}

		&__title {
			font-size: 1rem;
			font-weight: 600;
			color: #4e5663;
			margin: 0;
		}

		&__subtitle {
			font-size: 0.84rem;
			color: #858d9a;
			margin: 0;
			line-height: 1.6;
		}
	}
</style>
