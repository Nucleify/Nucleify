import {
  CRM_DEFAULT_SLA,
  CRM_SIZE_VALUE_USD,
  CRM_STAGES,
} from '../constants/crm'
import type {
  CrmFollowupMilestone,
  CrmLeadSize,
  CrmStage,
  NucCrmFiltersInterface,
  NucCrmLeadInterface,
  NucCrmSlaSettingsInterface,
} from '../types/crm'

const DAY_MS = 86_400_000
const FOLLOWUP_STAGES = new Set<CrmStage>(['new', 'replied'])

type LeadTiming = Pick<NucCrmLeadInterface, 'created_at' | 'stage'> & {
  next_action_at?: string | null
  estimate_email_sent_at?: string | null
}

export function crmStageLabel(stage: string): string {
  return CRM_STAGES.find((s) => s.id === stage)?.label ?? stage
}

export function crmSizeValue(size: string | null | undefined): number {
  return size && size in CRM_SIZE_VALUE_USD
    ? CRM_SIZE_VALUE_USD[size as CrmLeadSize]
    : 0
}

export function formatCrmUsd(amount: number): string {
  if (amount <= 0) return '$0'
  if (amount >= 1000) {
    const k = amount / 1000
    return `$${Number.isInteger(k) ? k : k.toFixed(1)}k`
  }
  return `$${amount}`
}

export function formatLeadAge(createdAt: string, now = new Date()): string {
  const minutes = Math.max(
    0,
    Math.floor((now.getTime() - new Date(createdAt).getTime()) / 60_000)
  )
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} h ago`
  return `${Math.floor(hours / 24)} d ago`
}

/** Adds Monday–Friday days, keeping the UTC time; public holidays are not modeled. */
export function replyDueAt(createdAt: string, businessDays = 1): Date {
  const due = new Date(createdAt)
  let remaining = Math.max(1, Math.round(businessDays))
  while (remaining > 0) {
    due.setUTCDate(due.getUTCDate() + 1)
    if (due.getUTCDay() !== 0 && due.getUTCDay() !== 6) remaining--
  }
  return due
}

export function isReplyOverdue(
  lead: Pick<NucCrmLeadInterface, 'created_at' | 'stage'>,
  now = new Date(),
  sla: NucCrmSlaSettingsInterface = CRM_DEFAULT_SLA
): boolean {
  return (
    lead.stage === 'new' &&
    now.getTime() > replyDueAt(lead.created_at, sla.replyOverdueDays).getTime()
  )
}

export function isNextActionDue(
  lead: Pick<NucCrmLeadInterface, 'stage'> & {
    next_action_at?: string | null
  },
  now = new Date()
): boolean {
  return (
    Boolean(lead.next_action_at) &&
    lead.stage !== 'won' &&
    lead.stage !== 'lost' &&
    new Date(lead.next_action_at as string).getTime() <= now.getTime()
  )
}

export function getEstimateFollowupDue(
  lead: Pick<NucCrmLeadInterface, 'stage'> & {
    estimate_email_sent_at?: string | null
  },
  now = new Date(),
  sla: NucCrmSlaSettingsInterface = CRM_DEFAULT_SLA
): CrmFollowupMilestone | null {
  if (!lead.estimate_email_sent_at || !FOLLOWUP_STAGES.has(lead.stage)) {
    return null
  }
  const sentMs = new Date(lead.estimate_email_sent_at).getTime()
  if (Number.isNaN(sentMs)) return null
  const elapsedDays = (now.getTime() - sentMs) / DAY_MS
  if (elapsedDays >= sla.followupSecondDays) return 'second'
  if (elapsedDays >= sla.followupFirstDays) return 'first'
  return null
}

export function isLeadActionable(
  lead: LeadTiming,
  now = new Date(),
  sla: NucCrmSlaSettingsInterface = CRM_DEFAULT_SLA
): boolean {
  return (
    isReplyOverdue(lead, now, sla) ||
    isNextActionDue(lead, now) ||
    getEstimateFollowupDue(lead, now, sla) !== null
  )
}

export function normalizeLeadEmail(email: string): string {
  const cleaned = email.trim().toLowerCase()
  if (!cleaned || cleaned.endsWith('.invalid')) return ''
  return cleaned
}

export function groupDuplicateLeads(
  leads: NucCrmLeadInterface[]
): Map<string, NucCrmLeadInterface[]> {
  const buckets = new Map<string, NucCrmLeadInterface[]>()
  for (const lead of leads) {
    const key = normalizeLeadEmail(lead.email)
    if (!key) continue
    const list = buckets.get(key)
    if (list) list.push(lead)
    else buckets.set(key, [lead])
  }
  const duplicates = new Map<string, NucCrmLeadInterface[]>()
  for (const [key, list] of buckets) {
    if (list.length >= 2) {
      duplicates.set(
        key,
        [...list].sort((a, b) => a.created_at.localeCompare(b.created_at))
      )
    }
  }
  return duplicates
}

export function getDuplicatePeers(
  lead: NucCrmLeadInterface,
  allLeads: NucCrmLeadInterface[]
): NucCrmLeadInterface[] {
  const key = normalizeLeadEmail(lead.email)
  if (!key) return []
  return allLeads
    .filter(
      (other) => other.id !== lead.id && normalizeLeadEmail(other.email) === key
    )
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
}

export function filterCrmLeads(
  leads: NucCrmLeadInterface[],
  filters: NucCrmFiltersInterface,
  options: { now?: Date; sla?: NucCrmSlaSettingsInterface } = {}
): NucCrmLeadInterface[] {
  const now = options.now ?? new Date()
  const sla = options.sla ?? CRM_DEFAULT_SLA
  const query = filters.search.trim().toLowerCase()
  const duplicateKeys = filters.duplicatesOnly
    ? new Set(groupDuplicateLeads(leads).keys())
    : null
  return leads.filter((lead) => {
    if (filters.actionableOnly && !isLeadActionable(lead, now, sla)) {
      return false
    }
    if (duplicateKeys && !duplicateKeys.has(normalizeLeadEmail(lead.email))) {
      return false
    }
    if (filters.lane !== 'all' && lead.lane !== filters.lane) return false
    if (filters.size !== 'all' && (lead.size ?? 'none') !== filters.size) {
      return false
    }
    if (filters.owner !== 'all' && lead.owner !== filters.owner) return false
    if (
      filters.source !== 'all' &&
      (lead.utm?.utm_source || 'none') !== filters.source
    ) {
      return false
    }
    if (
      filters.angle !== 'all' &&
      (lead.utm?.angle || 'none') !== filters.angle
    ) {
      return false
    }
    const day = lead.created_at.slice(0, 10)
    if (filters.from && day < filters.from) return false
    if (filters.to && day > filters.to) return false
    if (
      query &&
      ![lead.name, lead.email, lead.company ?? '', lead.quote_ref ?? ''].some(
        (value) => value.toLowerCase().includes(query)
      )
    ) {
      return false
    }
    return true
  })
}

function escapeCsvCell(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value
}

export function buildLeadsCsv(leads: NucCrmLeadInterface[]): string {
  const headers = [
    'created_at',
    'stage',
    'lane',
    'size',
    'owner',
    'name',
    'email',
    'company',
    'quote_ref',
    'next_action_at',
    'utm_source',
    'utm_angle',
  ]
  const rows = leads.map((lead) =>
    [
      lead.created_at,
      lead.stage,
      lead.lane,
      lead.size ?? '',
      lead.owner,
      lead.name,
      lead.email,
      lead.company ?? '',
      lead.quote_ref ?? '',
      lead.next_action_at ?? '',
      lead.utm?.utm_source ?? '',
      lead.utm?.angle ?? '',
    ]
      .map((cell) => escapeCsvCell(String(cell)))
      .join(',')
  )
  return [headers.join(','), ...rows].join('\n')
}

export function leadLocale(lead: Pick<NucCrmLeadInterface, 'answers'>) {
  return lead.answers?.locale === 'pl' ? 'pl' : 'en'
}

export function ownerInitials(owner: string): string {
  if (!owner || owner === 'Unassigned') return '-'
  return owner
    .replace(/@.*$/, '')
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}
