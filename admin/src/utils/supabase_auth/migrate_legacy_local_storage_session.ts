import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * One-shot migrate legacy localStorage sessions into cookie storage so existing
 * admins are not forced to re-login after the cookie cutover.
 */
export async function migrateLegacyLocalStorageSession(
  client: SupabaseClient
): Promise<void> {
  if (typeof window === 'undefined') return
  try {
    const { data } = await client.auth.getSession()
    if (data.session) return

    for (const [key, raw] of Object.entries(localStorage)) {
      if (!key.startsWith('sb-') || !key.endsWith('-auth-token') || !raw)
        continue
      const parsed = JSON.parse(raw)
      const access =
        parsed.access_token || parsed.currentSession?.access_token || ''
      const refresh =
        parsed.refresh_token || parsed.currentSession?.refresh_token || ''
      if (access && refresh) {
        await client.auth.setSession({
          access_token: access,
          refresh_token: refresh,
        })
        return
      }
    }
  } catch {
    // Ignore corrupt legacy payloads — user signs in fresh.
  }
}
