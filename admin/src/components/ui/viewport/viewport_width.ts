import { VIEWPORT_OPTIONS } from './constants'
import type { Viewport } from './types'

export function viewportWidth(id: Viewport): number | null {
  return VIEWPORT_OPTIONS.find((row) => row.value === id)?.width ?? null
}
