import path from 'node:path';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [vue()],
	resolve: {
		alias: {
			'@': path.resolve(__dirname, 'src')
		}
	},
	test: {
		environment: 'happy-dom',
		include: [
			'tests/content-scripts/**/*.{test,spec}.ts',
			'tests/infrastructure/**/*.{test,spec}.ts',
			'tests/pages/**/*.{test,spec}.ts'
		],
		passWithNoTests: true
	}
});
