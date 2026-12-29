import { describe, expect, it } from 'vitest'

import { useApiStatus } from '../supabase/api/response'

const ctx = {
  ok: (data: unknown) => ({ data }),
}

describe('useApiStatus', () => {
  it('returns a skip result with no input', () => {
    expect(useApiStatus()).toEqual({ handled: false })
  })

  it('returns method not allowed for 405', () => {
    expect(useApiStatus(405)).toEqual({
      handled: true,
      status: 405,
      body: { error: 'Method not allowed' },
    })
  })

  it('wraps ok payloads through ctx.ok', () => {
    expect(
      useApiStatus({ kind: 'ok', ctx, data: { id: 1 }, status: 201 })
    ).toEqual({
      handled: true,
      status: 201,
      body: { data: { id: 1 } },
    })
  })

  it('returns error, body, deleted, supabase, and scope results', () => {
    expect(
      useApiStatus({ kind: 'error', status: 404, error: 'Missing' })
    ).toEqual({
      handled: true,
      status: 404,
      body: { error: 'Missing' },
    })
    expect(
      useApiStatus({ kind: 'body', body: { data: true }, status: 201 })
    ).toEqual({
      handled: true,
      status: 201,
      body: { data: true },
    })
    expect(useApiStatus({ kind: 'deleted' })).toEqual({
      handled: true,
      body: { deleted: true },
    })
    expect(
      useApiStatus({
        kind: 'supabase',
        supabase: { message: 'duplicate key' },
        status: 400,
      })
    ).toEqual({
      handled: true,
      status: 400,
      body: { error: 'duplicate key' },
    })
    expect(
      useApiStatus({
        kind: 'scope',
        scope: { error: 'Unauthorized', status: 401 },
      })
    ).toEqual({
      handled: true,
      status: 401,
      body: { error: 'Unauthorized' },
    })
  })
})
