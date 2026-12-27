import type { SupabaseClient } from '@supabase/supabase-js'

import { requirePermission, resolveUserPermissions } from 'nuc_admin'
import type { ApiContext, ApiHandlerResult } from 'nuc_api'
import { apiError } from 'nuc_api'

import { useRuntimeConfig } from 'nitropack/runtime'
import { CRM_SETTINGS_KEYS, CRM_UNASSIGNED_OWNER } from '../../constants/crm'
import type {
  NucCrmPermissionsInterface,
  NucCrmSettingsInterface,
} from '../../types/crm'
import {
  normalizeCrmKpis,
  normalizeCrmPreferences,
  normalizeCrmSla,
} from '../../utils/settings'

export type CrmPermissionSlug =
  | 'crm.read'
  | 'crm.write'
  | 'crm.send'
  | 'crm.documents.write'
  | 'crm.settings.write'

export interface CrmEnv {
  resendKey: string
  from: string
  replyTo: string
  knowledgeApiToken: string
}

export const LEAD_COLUMNS =
  'id,created_at,updated_at,lane,name,email,company,sender_type,message,answers,utm,consent_at,consent_version,stage,size,budget_gap,quote_ref,estimate_path,estimate_email_sent_at,owner,next_action_at,lost_reason,contact_submission_id'

export function readCrmEnv(ctx: ApiContext): CrmEnv {
  let config: Record<string, unknown> = {}
  try {
    config = useRuntimeConfig(ctx.event) as Record<string, unknown>
  } catch {
    config = {}
  }
  const pick = (key: string, env: string) =>
    String(config[key] || process.env[env] || '').trim()
  return {
    resendKey: pick('authEmailResendKey', 'AUTH_EMAIL_RESEND_KEY'),
    from: pick('authEmailFrom', 'AUTH_EMAIL_FROM'),
    replyTo: pick('contactFormRecipient', 'CONTACT_FORM_EMAIL'),
    knowledgeApiToken: pick('knowledgeApiToken', 'NUXT_KNOWLEDGE_API_TOKEN'),
  }
}

/** Returns an error result when the user lacks `slug`, otherwise null. */
export async function crmGate(
  ctx: ApiContext,
  userId: string,
  slug: CrmPermissionSlug
): Promise<ApiHandlerResult | null> {
  const gate = await requirePermission(ctx.supabase, userId, slug)
  return gate.ok ? null : apiError(gate.status, gate.error)
}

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

function displayName(row: Record<string, unknown> | null | undefined) {
  const name = String(row?.name ?? '').trim()
  return name || String(row?.email ?? '').trim()
}

export async function resolveAuthorName(
  supabase: SupabaseClient,
  userId: string
): Promise<string> {
  const { data } = await supabase
    .from('user_profiles')
    .select('name,email')
    .eq('id', userId)
    .maybeSingle()
  return displayName(data as Record<string, unknown> | null) || 'admin'
}

/** Team members who hold any admin role, as owner labels. */
export async function listCrmOwners(supabase: SupabaseClient) {
  const { data: roleRows } = await supabase.from('user_roles').select('user_id')
  const ids = [...new Set((roleRows ?? []).map((row) => String(row.user_id)))]
  if (!ids.length) return [CRM_UNASSIGNED_OWNER]
  const { data: profiles } = await supabase
    .from('user_profiles')
    .select('id,name,email')
    .in('id', ids)
  const names = (profiles ?? [])
    .map((row) => displayName(row as Record<string, unknown>))
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b))
  return [CRM_UNASSIGNED_OWNER, ...new Set(names)]
}

export async function logCrmActivity(
  supabase: SupabaseClient,
  leadId: string,
  type: string,
  author: string,
  payload: Record<string, unknown> = {}
): Promise<string | null> {
  const { error } = await supabase
    .from('crm_lead_activities')
    .insert({ lead_id: leadId, type, author, payload })
  return error?.message ?? null
}

export async function readCrmSetting<T = unknown>(
  supabase: SupabaseClient,
  key: string
): Promise<T | null> {
  const { data } = await supabase
    .from('crm_settings')
    .select('value')
    .eq('key', key)
    .maybeSingle()
  return (data?.value as T | undefined) ?? null
}

export async function writeCrmSetting(
  supabase: SupabaseClient,
  key: string,
  value: unknown,
  author: string
): Promise<string | null> {
  const { error } = await supabase.from('crm_settings').upsert({
    key,
    value,
    updated_by: author,
    updated_at: new Date().toISOString(),
  })
  return error?.message ?? null
}

export async function loadCrmSettings(
  supabase: SupabaseClient
): Promise<NucCrmSettingsInterface> {
  const { data } = await supabase
    .from('crm_settings')
    .select('key,value')
    .in('key', [
      CRM_SETTINGS_KEYS.sla,
      CRM_SETTINGS_KEYS.preferences,
      CRM_SETTINGS_KEYS.kpis,
    ])
  const byKey = new Map(
    (data ?? []).map((row) => [String(row.key), row.value as unknown])
  )
  return {
    sla: normalizeCrmSla(byKey.get(CRM_SETTINGS_KEYS.sla)),
    preferences: normalizeCrmPreferences(
      byKey.get(CRM_SETTINGS_KEYS.preferences)
    ),
    kpis: normalizeCrmKpis(byKey.get(CRM_SETTINGS_KEYS.kpis)),
  }
}

export interface CrmEmailAttachment {
  filename: string
  content: string
}

export async function sendCrmEmail(
  env: CrmEnv,
  message: {
    to: string
    subject: string
    text?: string
    html?: string
    attachments?: CrmEmailAttachment[]
  }
): Promise<{ id: string | null; error: string | null }> {
  if (!env.resendKey || !env.from) {
    return { id: null, error: 'Email service not configured.' }
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.from,
        to: [message.to],
        reply_to: env.replyTo || undefined,
        subject: message.subject,
        text: message.text,
        html: message.html,
        attachments: message.attachments,
      }),
    })
    const body = (await res.json().catch(() => ({}))) as {
      id?: string
      message?: string
    }
    if (!res.ok) {
      return {
        id: null,
        error: body.message || `Resend API error (${res.status})`,
      }
    }
    return { id: body.id ?? null, error: null }
  } catch (e) {
    return {
      id: null,
      error: e instanceof Error ? e.message : 'Email send failed',
    }
  }
}

export function isUuid(value: string | undefined): value is string {
  return Boolean(
    value &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        value
      )
  )
}

export function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }
  return btoa(binary)
}
