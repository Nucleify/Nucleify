import type { SupabaseClient } from '@supabase/supabase-js'

import { resolveUserPermissions } from 'nuc_admin'

import type { CrmPermissionSlug } from './types'

import type { NucCrmPermissionsInterface } from '../../../types/crm'

export async function resolveCrmPermissions(
  supabase: SupabaseClient,
  userId: string
): Promise<NucCrmPermissionsInterface> {
  const resolved = await resolveUserPermissions(supabase, userId)
  const has = (slug: CrmPermissionSlug) =>
    resolved.bootstrap || resolved.permissions.includes(slug)
  return {
    read: has('crm.read'),
    write: has('crm.write'),
    send: has('crm.send'),
    documents: has('crm.documents.write'),
    settings: has('crm.settings.write'),
  }
}
