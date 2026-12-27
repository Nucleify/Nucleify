export type CrmStage =
  | 'new'
  | 'replied'
  | 'discovery_call'
  | 'repo_outline'
  | 'confirmed_quote'
  | 'pilot'
  | 'won'
  | 'lost'

export type CrmLane = 'quote' | 'partner' | 'contact' | 'referral'

export type CrmLeadSize = 'S' | 'M' | 'L' | 'XL'

export type CrmLostReason =
  | 'no_budget'
  | 'timing'
  | 'unsupported_stack'
  | 'chose_another_option'
  | 'no_reply'
  | 'other'

export type CrmLeadTier = 'hot' | 'warm' | 'cold'

export type CrmLocale = 'en' | 'pl'

export type CrmFollowupMilestone = 'first' | 'second'

export interface NucCrmLeadInterface {
  id: string
  created_at: string
  updated_at?: string
  lane: CrmLane
  name: string
  email: string
  company: string | null
  sender_type: string | null
  message: string
  answers: Record<string, string>
  utm: Record<string, string>
  consent_at: string | null
  consent_version: string | null
  stage: CrmStage
  size: CrmLeadSize | null
  budget_gap: boolean
  quote_ref: string | null
  estimate_path: string | null
  estimate_email_sent_at: string | null
  owner: string
  next_action_at: string | null
  lost_reason: CrmLostReason | null
  contact_submission_id?: string | null
}

export interface NucCrmActivityInterface {
  id: string
  lead_id: string
  type: string
  payload: Record<string, unknown>
  author: string
  created_at: string
}

export interface NucCrmOutboundMessageInterface {
  id: string
  lead_id: string
  kind: 'estimate_email' | 'draft_reply'
  to_email: string
  subject: string
  body_snapshot: string
  attachment_path: string | null
  status: 'generated' | 'sent' | 'failed' | 'not_sent'
  provider_id: string | null
  created_at: string
  sent_at: string | null
  error: string | null
}

export type CrmDraftStatus =
  | 'draft'
  | 'sent'
  | 'copied'
  | 'discarded'
  | 'failed'

export interface NucCrmReplyDraftInterface {
  id: string
  lead_id: string
  category: string
  language: CrmLocale
  subject: string
  body: string
  status: CrmDraftStatus
  approved_by: string | null
  approved_at: string | null
  created_at: string
  updated_at: string
}

export interface NucCrmLeadDetailInterface {
  lead: NucCrmLeadInterface
  activities: NucCrmActivityInterface[]
  messages: NucCrmOutboundMessageInterface[]
  drafts: NucCrmReplyDraftInterface[]
}

export type CrmDocumentKind = 'pdf' | 'html'

export interface NucCrmDocumentInterface {
  id: string
  title: string
  kind: CrmDocumentKind
  description: string
  storage_path: string | null
  html_template: string | null
  placeholders: string[]
  file_name: string
  created_at: string
  updated_at: string
}

export interface NucCrmFiltersInterface {
  lane: string
  size: string
  owner: string
  source: string
  angle: string
  from: string
  to: string
  search: string
  actionableOnly: boolean
  duplicatesOnly: boolean
}

export interface NucCrmLeadScoreInterface {
  score: number
  tier: CrmLeadTier
  tags: string[]
}

export type CrmKpiMetric =
  | 'leads_today'
  | 'leads_7d'
  | 'leads_30d'
  | 'leads_total'
  | 'overdue_replies'
  | 'won_count'
  | 'win_rate_pct'
  | 'reply_rate_pct'
  | 'pipeline_value_usd'
  | 'estimate_followups_due'

export type CrmKpiOperator = 'gte' | 'lte'

export type CrmKpiUnit = 'count' | 'percent' | 'usd'

export interface NucCrmKpiInterface {
  id: string
  title: string
  metric: CrmKpiMetric
  operator: CrmKpiOperator
  target: number
}

export interface NucCrmKpiEvaluationInterface {
  kpi: NucCrmKpiInterface
  actual: number
  met: boolean
  progressPct: number
  formattedActual: string
  formattedTarget: string
  metricLabel: string
}

export type CrmOverviewPeriod = '7d' | '14d' | '30d' | '90d' | 'all'

export interface NucCrmSeriesPointInterface {
  date: string
  label: string
  count: number
}

export interface NucCrmVelocityInterface {
  points: NucCrmSeriesPointInterface[]
  total: number
  prevTotal: number | null
  deltaPct: number | null
  granularity: 'day' | 'week'
}

export interface NucCrmBreakdownItemInterface {
  key: string
  label: string
  count: number
  sharePct: number
  color: string
  valueUsd?: number
}

export interface NucCrmPipelineSummaryInterface {
  activePipelineUsd: number
  wonValueUsd: number
  winRatePct: number
  replyRatePct: number
  avgScore: number
  activeCount: number
  wonCount: number
}

export interface NucCrmSlaSettingsInterface {
  /** Business days (Mon–Fri) before a `new` lead counts as an overdue reply. */
  replyOverdueDays: number
  followupFirstDays: number
  followupSecondDays: number
  digestEmail: string
}

export interface NucCrmPreferencesInterface {
  chartPeriod: CrmOverviewPeriod
  draftLocale: 'auto' | CrmLocale
}

export interface NucCrmSettingsInterface {
  sla: NucCrmSlaSettingsInterface
  preferences: NucCrmPreferencesInterface
  kpis: NucCrmKpiInterface[]
}

export interface NucCrmKnowledgeFolderInterface {
  id: string
  name: string
}

export interface NucCrmKnowledgeArticleInterface {
  id: string
  folderId: string
  title: string
  tags: string
  content: string
  updatedAt: string
}

export interface NucCrmKnowledgeBaseInterface {
  version: 1
  folders: NucCrmKnowledgeFolderInterface[]
  articles: NucCrmKnowledgeArticleInterface[]
}

export interface NucCrmPermissionsInterface {
  read: boolean
  write: boolean
  send: boolean
  documents: boolean
  settings: boolean
}

export interface NucCrmSummaryInterface {
  permissions: NucCrmPermissionsInterface
  owners: string[]
  settings: NucCrmSettingsInterface
  counts: {
    leads: number
    overdueReplies: number
    actionable: number
  }
}

export interface NucCrmIntegrationsInterface {
  supabase: boolean
  resend: boolean
  resendFrom: string
  resendReplyTo: string
  knowledgeApiToken: boolean
}
