import type {
  CrmKpiMetric,
  CrmKpiOperator,
  CrmKpiUnit,
  CrmLane,
  CrmLeadSize,
  CrmLeadTier,
  CrmLostReason,
  CrmOverviewPeriod,
  CrmStage,
  NucCrmFiltersInterface,
  NucCrmKpiInterface,
  NucCrmPreferencesInterface,
  NucCrmSlaSettingsInterface,
} from '../types/crm'

export const CRM_STAGES: readonly { id: CrmStage; label: string }[] = [
  { id: 'new', label: 'New' },
  { id: 'replied', label: 'Replied' },
  { id: 'discovery_call', label: 'Discovery call' },
  { id: 'repo_outline', label: 'Repo outline' },
  { id: 'confirmed_quote', label: 'Confirmed quote' },
  { id: 'pilot', label: 'Pilot' },
  { id: 'won', label: 'Won' },
  { id: 'lost', label: 'Lost' },
]

export const CRM_STAGE_IDS: readonly CrmStage[] = CRM_STAGES.map((s) => s.id)

export const CRM_LANES: readonly CrmLane[] = [
  'quote',
  'partner',
  'contact',
  'referral',
]

export const CRM_SIZES: readonly CrmLeadSize[] = ['S', 'M', 'L', 'XL']

export const CRM_UNASSIGNED_OWNER = 'Unassigned'

export const CRM_LOST_REASONS: readonly {
  value: CrmLostReason
  label: string
}[] = [
  { value: 'no_budget', label: 'No budget' },
  { value: 'timing', label: 'Timing' },
  { value: 'unsupported_stack', label: 'Unsupported stack' },
  { value: 'chose_another_option', label: 'Chose another option' },
  { value: 'no_reply', label: 'No reply' },
  { value: 'other', label: 'Other' },
]

export const CRM_LOST_REASON_IDS: readonly CrmLostReason[] =
  CRM_LOST_REASONS.map((r) => r.value)

export const CRM_QUOTE_RANGES: Record<
  CrmLeadSize,
  { price: string; time: string }
> = {
  S: { price: '$5-8k', time: 'about 1 week' },
  M: { price: '$8-14k', time: 'about 1-2 weeks' },
  L: { price: '$14-20k', time: 'about 2 weeks' },
  XL: { price: '$20k+', time: 'after a repo audit' },
}

export const CRM_SIZE_DESCRIPTIONS: Record<CrmLeadSize, string> = {
  S: 'One app, simple routes, few custom UI libraries.',
  M: 'Typical SaaS or admin panel with standard libraries.',
  L: 'Web + admin, dense integrations, design system, i18n.',
  XL: 'Multi-app or monorepo, heavy compliance or payments.',
}

/** Midpoint value per size, used for pipeline totals. */
export const CRM_SIZE_VALUE_USD: Record<CrmLeadSize, number> = {
  S: 6500,
  M: 11000,
  L: 17000,
  XL: 25000,
}

export const CRM_FRAMEWORKS = [
  'Vue',
  'React',
  'Nuxt',
  'Next',
  'Astro',
  'Svelte',
  'Solid',
] as const

export const CRM_TIER_LABELS: Record<CrmLeadTier, string> = {
  hot: 'Hot',
  warm: 'Warm',
  cold: 'Cold',
}

export const CRM_DOCUMENTS_BUCKET = 'crm-documents'
export const CRM_ESTIMATES_BUCKET = 'crm-estimates'

export const CRM_SETTINGS_KEYS = {
  sla: 'sla',
  preferences: 'preferences',
  kpis: 'kpis',
  knowledge: 'reply_knowledge',
} as const

export const CRM_EMPTY_FILTERS: NucCrmFiltersInterface = {
  lane: 'all',
  size: 'all',
  owner: 'all',
  source: 'all',
  angle: 'all',
  from: '',
  to: '',
  search: '',
  actionableOnly: false,
  duplicatesOnly: false,
}

export const CRM_DEFAULT_SLA: NucCrmSlaSettingsInterface = {
  replyOverdueDays: 1,
  followupFirstDays: 3,
  followupSecondDays: 7,
  digestEmail: '',
}

export const CRM_DEFAULT_PREFERENCES: NucCrmPreferencesInterface = {
  chartPeriod: '14d',
  draftLocale: 'auto',
}

export const CRM_KPI_METRIC_META: Record<
  CrmKpiMetric,
  { label: string; unit: CrmKpiUnit; defaultOperator: CrmKpiOperator }
> = {
  leads_today: {
    label: 'New leads today',
    unit: 'count',
    defaultOperator: 'gte',
  },
  leads_7d: {
    label: 'Leads (last 7 days)',
    unit: 'count',
    defaultOperator: 'gte',
  },
  leads_30d: {
    label: 'Leads (last 30 days)',
    unit: 'count',
    defaultOperator: 'gte',
  },
  leads_total: { label: 'Total leads', unit: 'count', defaultOperator: 'gte' },
  overdue_replies: {
    label: 'Overdue replies',
    unit: 'count',
    defaultOperator: 'lte',
  },
  won_count: { label: 'Won deals', unit: 'count', defaultOperator: 'gte' },
  win_rate_pct: {
    label: 'Win rate (%)',
    unit: 'percent',
    defaultOperator: 'gte',
  },
  reply_rate_pct: {
    label: 'Response rate (%)',
    unit: 'percent',
    defaultOperator: 'gte',
  },
  pipeline_value_usd: {
    label: 'Active pipeline value ($)',
    unit: 'usd',
    defaultOperator: 'gte',
  },
  estimate_followups_due: {
    label: 'Estimate follow-ups due',
    unit: 'count',
    defaultOperator: 'lte',
  },
}

export const CRM_DEFAULT_KPIS: readonly NucCrmKpiInterface[] = [
  {
    id: 'kpi-leads-30d',
    title: 'Monthly inbound leads',
    metric: 'leads_30d',
    operator: 'gte',
    target: 20,
  },
  {
    id: 'kpi-overdue-sla',
    title: 'Reply SLA overdue',
    metric: 'overdue_replies',
    operator: 'lte',
    target: 0,
  },
  {
    id: 'kpi-pipeline-value',
    title: 'Active pipeline value',
    metric: 'pipeline_value_usd',
    operator: 'gte',
    target: 50000,
  },
  {
    id: 'kpi-response-rate',
    title: 'Lead response rate',
    metric: 'reply_rate_pct',
    operator: 'gte',
    target: 80,
  },
]

export const CRM_OVERVIEW_PERIODS: readonly {
  value: CrmOverviewPeriod
  label: string
}[] = [
  { value: '7d', label: '7D' },
  { value: '14d', label: '14D' },
  { value: '30d', label: '30D' },
  { value: '90d', label: '90D' },
  { value: 'all', label: 'All' },
]

export const CRM_STAGE_COLORS: Record<CrmStage, string> = {
  new: '#22c55e',
  replied: '#4ade80',
  discovery_call: '#2dd4bf',
  repo_outline: '#38bdf8',
  confirmed_quote: '#60a5fa',
  pilot: '#a78bfa',
  won: '#16a34a',
  lost: '#71717a',
}

export const CRM_LANE_COLORS: Record<string, string> = {
  quote: '#22c55e',
  contact: '#38bdf8',
  partner: '#a78bfa',
  referral: '#f59e0b',
}

export const CRM_TIER_COLORS: Record<CrmLeadTier, string> = {
  hot: '#ef4444',
  warm: '#f59e0b',
  cold: '#94a3b8',
}

export const CRM_SIZE_COLORS: Record<CrmLeadSize, string> = {
  S: '#2dd4bf',
  M: '#22c55e',
  L: '#38bdf8',
  XL: '#a78bfa',
}

export const CRM_DRAFT_CATEGORIES = [
  'migration_inquiry',
  'partner_inquiry',
  'unsupported_stack',
  'general_question',
  'spam',
  'job_application',
  'vendor_pitch',
  'unrelated',
] as const

export const CRM_DRAFT_STATUS_LABELS: Record<string, string> = {
  sent: 'Sent',
  copied: 'Approved - copied for manual sending',
  discarded: 'Discarded',
  failed: 'Sending failed',
}

export const CRM_ACTIVITY_LABELS: Record<string, string> = {
  submitted: 'Lead created',
  stage_changed: 'Stage changed',
  note: 'Internal note',
  contact_logged: 'Contact logged',
  assignment_updated: 'Assignment updated',
  merged_duplicate: 'Duplicate merged',
  draft_generated: 'Reply draft created',
  draft_discarded: 'Reply draft discarded',
  draft_approved: 'Reply approved',
  draft_sent: 'Reply sent',
  estimate_generated: 'Estimate generated',
  email_sent: 'Estimate sent',
  email_failed: 'Estimate failed',
  followup_reminder_first: 'First follow-up reminder',
  followup_reminder_second: 'Second follow-up reminder',
  lead_anonymised: 'Lead anonymised',
}
