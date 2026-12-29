import { getSupabaseClient } from './get_supabase_client'

export async function getSupabaseAccessToken(): Promise<string | undefined> {
  if (typeof window === 'undefined') return undefined

  try {
    const {
      data: { session },
    } = await getSupabaseClient().auth.getSession()

    return session?.access_token
  } catch {
    return undefined
  }
}
