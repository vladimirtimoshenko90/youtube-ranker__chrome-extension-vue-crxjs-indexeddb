import { beforeEach, describe, expect, it } from 'vitest'
import { injectWatchMain } from '@/content-scripts/surfaces/watch-main/inject.watchMain'
import { loadFixture } from '../_fixtures/loadFixture'
import { installChromeStub } from '../_stubs/chrome.stub'

describe('watch-main inject', () => {
	beforeEach(() => {
		installChromeStub()
	})

	it('mounts .rating-root under watch-main inject target', () => {
		// arrange
		loadFixture('watch-main')
		const target = document.querySelector('#player-container ytd-player')
		expect(target).not.toBeNull()

		// act
		injectWatchMain()

		// assert
		expect(target!.querySelector('.rating-root')).not.toBeNull()
	})

	it('mounts after soft navigation', () => {
		// arrange
		loadFixture('watch-main', 'nav-after-home')
		const target = document.querySelector('#player-container ytd-player')
		expect(target).not.toBeNull()

		// act
		injectWatchMain()

		// assert
		expect(target!.querySelector('.rating-root')).not.toBeNull()
	})

	it('shows the rating widget when the watch page has multiple co-authors', () => {
		// arrange
		loadFixture('watch-main', 'multi-author')
		const target = document.querySelector('#player-container ytd-player')
		expect(target).not.toBeNull()

		// act
		injectWatchMain()

		// assert
		expect(target!.querySelector('.rating-root')).not.toBeNull()
	})
})


