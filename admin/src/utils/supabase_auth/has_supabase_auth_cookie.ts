import type { H3Event } from 'h3'
import { parseCookies } from 'h3'

/** True when any Supabase auth cookie is present (cheap gate before getSession). */
export function hasSupabaseAuthCookie(event: H3Event): boolean {
  return Object.keys(parseCookies(event)).some(
    (name) => name.startsWith('sb-') && name.includes('auth-token')
  )
}
