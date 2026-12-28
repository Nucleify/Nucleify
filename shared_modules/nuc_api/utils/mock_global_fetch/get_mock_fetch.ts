import type { Mock } from 'vitest'

export function getMockFetch(): Mock {
  return globalThis.fetch as unknown as Mock
}
