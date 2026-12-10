import { describe, expect, it } from 'vitest'
import {
	loadFixture,
	SURFACE_MARKERS,
	type Surface
} from './fixtures/loadFixture'

const surfaces: Surface[] = [
	'home',
	'search',
	'watch-main',
	'watch-sidebar',
	'channel'
]

describe('content-script happy-path fixtures', () => {
	it.each(surfaces)('loads %s fixture into the test DOM', (surface) => {
		loadFixture(surface)
		expect(document.querySelector(SURFACE_MARKERS[surface])).not.toBeNull()
	})
})
