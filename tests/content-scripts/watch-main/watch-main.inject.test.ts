import { beforeEach, describe, expect, it } from 'vitest'
import { injectWatchMain } from '@/content-scripts/surfaces/watch-main/inject.watchMain'
import { loadFixture } from '../_fixtures/loadFixture'
import { installChromeStub } from '../_stubs/chrome.stub'

describe('watch-main inject', () => {
	beforeEach(() => {
		installChromeStub()
	})

	it('mounts .rating-root under watch-main inject target', () => {
		loadFixture('watch-main')
		const target = document.querySelector('#player-container ytd-player')
		expect(target).not.toBeNull()

		injectWatchMain()

		expect(target!.querySelector('.rating-root')).not.toBeNull()
	})
})
