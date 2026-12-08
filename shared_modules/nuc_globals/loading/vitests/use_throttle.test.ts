import { beforeEach, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

import { useThrottle } from '../utils/use_throttle'

beforeEach((): void => {
  vi.useFakeTimers()
  vi.clearAllTimers()
})

it('throttles the callback execution', async (): Promise<void> => {
  const { throttle, isThrottled } = useThrottle()
  const mockCallback = vi.fn()

  throttle(mockCallback, 100)

  expect(isThrottled.value).toBe(true)
  expect(mockCallback).not.toHaveBeenCalled()

  vi.advanceTimersByTime(100)

  await nextTick()

  expect(mockCallback).toHaveBeenCalled()
  expect(isThrottled.value).toBe(true)
})
