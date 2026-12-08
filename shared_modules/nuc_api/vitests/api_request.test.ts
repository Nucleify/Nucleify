import { beforeEach, describe, expect, it, type Mock, vi } from 'vitest'

import * as nucleifyMod0 from '../constants/methods'
import * as nucleifyMod2 from '../utils/api_request'
import * as nucleifyMod1 from '../utils/mock_global_fetch'

describe('apiRequest', () => {
  beforeEach(() => vi.clearAllMocks())

  it('calls fetch with all HTTP methods and returns response', async () => {
    for (const method of nucleifyMod0.httpMethods) {
      nucleifyMod1.mockGlobalFetch(vi, { ok: method })
      const res = await nucleifyMod2.apiRequest('/api/test', method, { a: 1 })
      expect(nucleifyMod1.getMockFetch()).toHaveBeenCalledWith(
        '/api/test',
        expect.objectContaining({
          method,
          body: JSON.stringify({ a: 1 }),
        })
      )
      expect(res).toEqual({ ok: method })
    }
  })

  it('calls fetch with id in url', async () => {
    nucleifyMod1.mockGlobalFetch(vi, { id: 2 })
    await nucleifyMod2.apiRequest('/api/test', 'GET', null, 2)
    expect(nucleifyMod1.getMockFetch()).toHaveBeenCalledWith(
      '/api/test/2',
      expect.anything()
    )
  })
})
