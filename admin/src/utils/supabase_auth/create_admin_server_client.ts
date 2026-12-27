import { createServerClient } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { H3Event } from 'h3'
import { parseCookies, setCookie } from 'h3'
import { publicConfig } from './public_config'

/** Cookie-backed server client for Nuxt middleware / SSR. */
export function createAdminServerClient(event: H3Event): SupabaseClient {
  const { supabaseUrl, supabaseKey } = publicConfig()
  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () =>
        Object.entries(parseCookies(event)).map(([name, value]) => ({
          name,
          value,
        })),
      setAll: (cookiesToSet) => {
        for (const { name, value, options } of cookiesToSet) {
          setCookie(event, name, value, {
            path: '/',
            sameSite: 'lax',
            ...options,
          })
        }
      },
    },
  })
}
