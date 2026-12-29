import { BROWSER_CLIENT_KEY } from './constants'
import type { BrowserSupabaseSlot } from './types'

export function readBrowserSlot(): BrowserSupabaseSlot | null {
  if (typeof globalThis === 'undefined') return null
  const slot = (globalThis as Record<string, unknown>)[BROWSER_CLIENT_KEY]
  return slot && typeof slot === 'object' ? (slot as BrowserSupabaseSlot) : null
}
