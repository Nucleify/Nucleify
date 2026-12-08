import { afterEach, beforeEach, expect, it } from 'vitest'

import { isDesktop } from '../utils/is_desktop'

beforeEach((): void => {
  Object.defineProperty(window.screen, 'width', {
    configurable: true,
    writable: true,
  })
})

afterEach((): void => {
  delete window.screen.width
})

it('returns true for screen width greater than 992', (): void => {
  window.screen.width = 1200
  expect(isDesktop()).toBe(true)
})

it('returns false for screen width less than or equal to 992', (): void => {
  window.screen.width = 992
  expect(isDesktop()).toBe(false)

  window.screen.width = 800
  expect(isDesktop()).toBe(false)
})
