import { BROWSER_CLIENT_KEY } from './constants'
import type { BrowserSupabaseSlot } from './types'

export function writeBrowserSlot(slot: BrowserSupabaseSlot | null): void {
  if (typeof globalThis === 'undefined') return
  ;(globalThis as Record<string, unknown>)[BROWSER_CLIENT_KEY] = slot
}
