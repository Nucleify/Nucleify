import type { Mock } from 'vitest'

import type { MockGlobalFetchOptions, VitestContextWithMocking } from './types'

export function mockGlobalFetch(
  vi: VitestContextWithMocking,
  response: unknown,
  options: MockGlobalFetchOptions = {}
): Mock {
  const { ok = true, status = ok ? 200 : 404 } = options

  const mockFetch: Mock = vi.fn().mockImplementation(async () => ({
    ok,
    status,
    statusText: ok ? 'OK' : 'Not Found',
    json: async () => response,
  }))

  vi.stubGlobal('fetch', mockFetch)
  return mockFetch
}
