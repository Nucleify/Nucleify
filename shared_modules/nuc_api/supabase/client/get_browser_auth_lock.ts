import { BROWSER_AUTH_LOCK_KEY } from './constants'
import type { AuthLockFn } from './types'

/**
 * In-tab queue instead of `navigator.locks`.
 * Auth-js auto-refresh uses acquireTimeout 0; Navigator LockManager then throws
 * `NavigatorLockAcquireTimeoutError` (often as an uncaught promise) whenever
 * getSession/signIn already holds the lock — common under Nuxt/Next HMR / Strict Mode.
 * Pass into `@supabase/ssr` `createBrowserClient({ auth: { lock } })` as well.
 */
export function getBrowserAuthLock(): AuthLockFn {
  const g = globalThis as Record<string, unknown>
  const existing = g[BROWSER_AUTH_LOCK_KEY]
  if (typeof existing === 'function') return existing as AuthLockFn

  const tails = new Map<string, Promise<unknown>>()
  const lock: AuthLockFn = async (name, _acquireTimeout, fn) => {
    const prev = tails.get(name) ?? Promise.resolve()
    const run = prev.then(
      () => fn(),
      () => fn()
    )
    tails.set(
      name,
      run.then(
        () => undefined,
        () => undefined
      )
    )
    return run
  }

  g[BROWSER_AUTH_LOCK_KEY] = lock
  return lock
}
