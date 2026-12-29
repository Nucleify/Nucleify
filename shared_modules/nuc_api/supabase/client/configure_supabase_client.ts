import { readBrowserSlot } from './read_browser_slot'
import { supabaseClientState } from './state'
import { writeBrowserSlot } from './write_browser_slot'

export function configureSupabaseClient(config: {
  supabaseUrl?: string
  supabaseKey?: string
}): void {
  const supabaseUrl = String(config.supabaseUrl || '')
  const supabaseKey = String(config.supabaseKey || '')
  if (!supabaseUrl || !supabaseKey) return

  supabaseClientState.injectedPublicConfig = { supabaseUrl, supabaseKey }

  const slot = readBrowserSlot()
  if (
    slot &&
    (slot.supabaseUrl !== supabaseUrl || slot.supabaseKey !== supabaseKey)
  ) {
    // Drop only when credentials change — nulling on every configure (HMR /
    // plugin re-run) leaves the old client's auto-refresh holding the auth lock.
    writeBrowserSlot(null)
  }
}
