<script setup lang="ts">
	import { computed } from 'vue';

	const props = defineProps<{ name: string }>();

	const initial = computed(() => props.name.trim().charAt(0).toUpperCase() || '?');
</script>

<template>
	<span class="author-avatar" aria-hidden="true">{{ initial }}</span>
</template>

<style scoped lang="scss">
	.author-avatar {
		flex: 0 0 40px;
		width: 40px;
		height: 40px;
		display: inline-grid;
		place-items: center;
		border-radius: 50%;
		background: #e7e9ed;
		color: #525866;
		font-size: 0.9rem;
		font-weight: 600;
		line-height: 1;
		user-select: none;
	}
</style>
