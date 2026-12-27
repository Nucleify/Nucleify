import type { SupabaseClient } from '@supabase/supabase-js'

import {
  CRM_LANES,
  CRM_SIZES,
  CRM_STAGE_IDS,
  CRM_UNASSIGNED_OWNER,
} from '../../constants/crm'
import type {
  CrmLane,
  CrmLeadSize,
  CrmStage,
  NucCrmLeadInterface,
} from '../../types/crm'
import { normalizeLeadEmail } from '../../utils/crm'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export interface CrmLeadInput {
  name: string
  email: string
  company?: string | null
  senderType?: string | null
  lane?: CrmLane
  stage?: CrmStage
  owner?: string
  size?: CrmLeadSize | null
  message?: string
  answers?: Record<string, string>
  utm?: Record<string, string>
  nextActionAt?: string | null
  consentVersion?: string
  contactSubmissionId?: string | null
}

function str(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function stringRecord(value: unknown, maxKeys = 40): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const out: Record<string, string> = {}
  for (const [key, raw] of Object.entries(value).slice(0, maxKeys)) {
    const v = str(raw, 500)
    if (v) out[key.slice(0, 60)] = v
  }
  return out
}

export function parseIsoOrNull(value: unknown): string | null | undefined {
  if (value === null || value === '') return null
  if (typeof value !== 'string') return undefined
  const t = Date.parse(value)
  return Number.isNaN(t) ? undefined : new Date(t).toISOString()
}

/** Validates an admin "Add lead" body; returns an error message or the normalized input. */
export function parseManualLeadBody(
  body: Record<string, unknown>
): CrmLeadInput | string {
  const name = str(body.name, 200)
  const email = str(body.email, 320).toLowerCase()
  if (!name || !EMAIL_RE.test(email)) {
    return 'Please enter a valid name and email address.'
  }
  const lane = CRM_LANES.includes(body.lane as CrmLane)
    ? (body.lane as CrmLane)
    : 'quote'
  const stage = CRM_STAGE_IDS.includes(body.stage as CrmStage)
    ? (body.stage as CrmStage)
    : 'new'
  const size = CRM_SIZES.includes(body.size as CrmLeadSize)
    ? (body.size as CrmLeadSize)
    : null
  const nextActionAt = parseIsoOrNull(body.nextActionAt)
  if (nextActionAt === undefined && body.nextActionAt !== undefined) {
    return 'Next action date is invalid.'
  }
  const answers: Record<string, string> = {}
  for (const [key, field] of [
    ['source', 'source'],
    ['target', 'target'],
    ['surfaces', 'scope'],
    ['routes', 'routes'],
    ['budget', 'budget'],
  ] as const) {
    const value = str(body[field], 120)
    if (value) answers[key] = value
  }
  return {
    name,
    email,
    company: str(body.company, 200) || null,
    senderType: str(body.senderType, 120) || null,
    lane,
    stage: stage === 'lost' ? 'new' : stage,
    owner: str(body.owner, 120) || CRM_UNASSIGNED_OWNER,
    size,
    message: str(body.message, 4000),
    answers,
    utm: stringRecord(body.utm),
    nextActionAt: nextActionAt ?? null,
    consentVersion: 'admin-manual',
  }
}

export async function allocateQuoteRef(
  supabase: SupabaseClient
): Promise<string> {
  const { data } = await supabase.rpc('crm_allocate_quote_reference')
  if (typeof data === 'string' && data) return data
  const suffix = String(Math.floor(Math.random() * 9000) + 1000)
  return `NQ-${new Date().getUTCFullYear()}-${suffix}`
}

export async function createCrmLead(
  supabase: SupabaseClient,
  input: CrmLeadInput,
  author: string
): Promise<{ lead: NucCrmLeadInterface | null; error: string | null }> {
  const lane = input.lane ?? 'contact'
  const quoteRef =
    lane === 'quote' || input.size ? await allocateQuoteRef(supabase) : null
  const { data, error } = await supabase
    .from('crm_leads')
    .insert({
      lane,
      name: input.name,
      email: input.email,
      email_normalized: normalizeLeadEmail(input.email),
      company: input.company ?? null,
      sender_type: input.senderType ?? null,
      message: input.message ?? '',
      answers: input.answers ?? {},
      utm: input.utm ?? {},
      consent_at: new Date().toISOString(),
      consent_version: input.consentVersion ?? null,
      stage: input.stage ?? 'new',
      size: input.size ?? null,
      quote_ref: quoteRef,
      owner: input.owner || CRM_UNASSIGNED_OWNER,
      next_action_at: input.nextActionAt ?? null,
      contact_submission_id: input.contactSubmissionId ?? null,
    })
    .select('*')
    .single()
  if (error || !data) {
    return { lead: null, error: error?.message ?? 'Could not create lead.' }
  }
  const lead = data as NucCrmLeadInterface
  await supabase.from('crm_lead_activities').insert({
    lead_id: lead.id,
    type: 'submitted',
    author,
    payload: {
      lane,
      manual: input.consentVersion === 'admin-manual',
      contact_submission_id: input.contactSubmissionId ?? null,
    },
  })
  return { lead, error: null }
}

/** Contact-form submission → CRM lead in the `contact` lane. */
export function contactSubmissionToLead(row: {
  id?: string | null
  name?: string | null
  email: string
  type?: string | null
  message?: string | null
  meta?: Record<string, unknown> | null
}): CrmLeadInput {
  const email = row.email.trim().toLowerCase()
  const answers: Record<string, string> = {}
  if (row.type) answers.contact_type = row.type
  return {
    name: row.name?.trim() || email,
    email,
    lane: 'contact',
    message: row.message ?? '',
    answers,
    utm: stringRecord(row.meta?.utm),
    consentVersion: 'contact-form',
    contactSubmissionId: row.id ?? null,
  }
}
