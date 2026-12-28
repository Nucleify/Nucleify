import type { vi } from 'vitest'

export interface VitestContextWithMocking {
  fn: typeof vi.fn
  stubGlobal: typeof vi.stubGlobal
}

export type MockGlobalFetchOptions = {
  ok?: boolean
  status?: number
}
