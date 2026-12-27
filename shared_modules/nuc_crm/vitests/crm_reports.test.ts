import { describe, expect, it } from 'vitest'

import { makeLead } from './lead_fixture'

import { CRM_DEFAULT_SLA } from '../constants/crm'
import {
  extractPlaceholders,
  filterCrmDocuments,
  getCrmDocumentLocale,
  renderHtmlTemplate,
} from '../utils/documents'
import { funnelReport, sortedCounts, weekStart } from '../utils/funnel_report'
import {
  createDefaultKnowledgeBase,
  filterKnowledgeArticles,
  knowledgeToMarkdown,
  parseKnowledgeBase,
} from '../utils/knowledge_base'
import {
  computeKpiMetric,
  evaluateCrmKpi,
  filterLeadsByPeriod,
  formatKpiValue,
} from '../utils/kpis'
import {
  normalizeCrmKpis,
  normalizeCrmPreferences,
  normalizeCrmSla,
} from '../utils/settings'

const NOW = new Date('2026-12-27T12:00:00.000Z')

describe('kpis', () => {
  const leads = [
    makeLead({ id: 'a', created_at: '2026-12-27T08:00:00Z' }),
    makeLead({ id: 'b', created_at: '2026-12-22T08:00:00Z', stage: 'won' }),
    makeLead({
      id: 'c',
      created_at: '2026-11-01T08:00:00Z',
      stage: 'lost',
      size: 'XL',
    }),
    makeLead({
      id: 'd',
      created_at: '2026-12-10T08:00:00Z',
      stage: 'replied',
      size: 'M',
    }),
  ]

  it('computes metrics', () => {
    expect(computeKpiMetric('leads_today', leads, NOW)).toBe(1)
    expect(computeKpiMetric('leads_7d', leads, NOW)).toBe(2)
    expect(computeKpiMetric('leads_total', leads, NOW)).toBe(4)
    expect(computeKpiMetric('win_rate_pct', leads, NOW)).toBe(50)
    expect(computeKpiMetric('reply_rate_pct', leads, NOW)).toBe(75)
    expect(computeKpiMetric('pipeline_value_usd', leads, NOW)).toBe(11000)
    expect(
      computeKpiMetric('overdue_replies', leads, NOW, CRM_DEFAULT_SLA)
    ).toBe(0)
  })

  it('evaluates targets in both directions', () => {
    const gte = evaluateCrmKpi(
      {
        id: 'k',
        title: 'Leads',
        metric: 'leads_7d',
        operator: 'gte',
        target: 4,
      },
      leads,
      NOW
    )
    expect(gte.met).toBe(false)
    expect(gte.progressPct).toBe(50)
    const lte = evaluateCrmKpi(
      {
        id: 'k',
        title: 'Overdue',
        metric: 'overdue_replies',
        operator: 'lte',
        target: 0,
      },
      leads,
      NOW
    )
    expect(lte.met).toBe(true)
  })

  it('filters by period and formats values', () => {
    expect(filterLeadsByPeriod(leads, '7d', NOW)).toHaveLength(2)
    expect(filterLeadsByPeriod(leads, 'all', NOW)).toHaveLength(4)
    expect(formatKpiValue(42, 'percent')).toBe('42%')
    expect(formatKpiValue(11000, 'usd')).toBe('$11k')
  })
})

describe('funnelReport', () => {
  it('groups leads by Monday week and counts sources', () => {
    expect(weekStart('2026-12-27T10:00:00Z')).toBe('2026-12-21')
    const report = funnelReport([
      makeLead({
        lane: 'quote',
        size: 'M',
        created_at: '2026-12-22T00:00:00Z',
      }),
      makeLead({
        lane: 'contact',
        created_at: '2026-12-15T00:00:00Z',
        utm: {
          utm_source: 'linkedin',
          referrer: 'https://www.google.com/search',
        },
      }),
    ])
    expect(report.total).toBe(2)
    expect(report.weekRows.map((row) => row.week)).toEqual([
      '2026-12-21',
      '2026-12-14',
    ])
    expect(report.sizes.M).toBe(1)
    expect(report.referrers).toEqual({ 'google.com': 1 })
    expect(sortedCounts({ a: 1, b: 3 })[0]).toEqual(['b', 3])
  })
})

describe('documents', () => {
  it('extracts placeholders and renders escaped values', () => {
    const html =
      '<p>{{ name }} · {{name}} · {{ quote_ref }} · {{ missing }}</p>'
    expect(extractPlaceholders(html)).toEqual(['name', 'quote_ref', 'missing'])
    expect(
      renderHtmlTemplate(html, { name: '<b>A</b>', quote_ref: 'NQ-1' })
    ).toBe('<p>&lt;b&gt;A&lt;/b&gt; · &lt;b&gt;A&lt;/b&gt; · NQ-1 · </p>')
  })

  it('detects locale and filters', () => {
    const docs = [
      {
        id: '1',
        title: 'Estimate (PL)',
        kind: 'html' as const,
        description: '',
        storage_path: null,
        html_template: '',
        placeholders: ['name'],
        file_name: 'estimate-pl.html',
        created_at: '',
        updated_at: '',
      },
      {
        id: '2',
        title: 'Brochure',
        kind: 'pdf' as const,
        description: '',
        storage_path: 'x.pdf',
        html_template: null,
        placeholders: [],
        file_name: 'brochure.pdf',
        created_at: '',
        updated_at: '',
      },
    ]
    expect(getCrmDocumentLocale(docs[0])).toBe('pl')
    expect(getCrmDocumentLocale(docs[1])).toBe('en')
    expect(
      filterCrmDocuments(docs, { kind: 'pdf', search: '' }).map((d) => d.id)
    ).toEqual(['2'])
    expect(
      filterCrmDocuments(docs, { kind: 'all', locale: 'pl', search: '' })
    ).toHaveLength(1)
  })
})

describe('knowledge base', () => {
  it('parses, filters and exports markdown', () => {
    const base = createDefaultKnowledgeBase()
    expect(base.folders.length).toBeGreaterThan(0)
    expect(parseKnowledgeBase(JSON.parse(JSON.stringify(base)))).toEqual(base)
    expect(parseKnowledgeBase(null).version).toBe(1)
    const first = base.articles[0]
    expect(
      filterKnowledgeArticles(base, { query: first.title.toLowerCase() })
    ).toContainEqual(first)
    expect(knowledgeToMarkdown(base)).toContain(`## ${first.title}`)
  })
})

describe('settings normalisation', () => {
  it('clamps SLA values and drops invalid emails', () => {
    expect(
      normalizeCrmSla({
        replyOverdueDays: 99,
        followupFirstDays: 5,
        followupSecondDays: 2,
        digestEmail: 'nope',
      })
    ).toEqual({
      replyOverdueDays: 30,
      followupFirstDays: 5,
      followupSecondDays: 6,
      digestEmail: '',
    })
  })

  it('falls back to defaults for unknown preferences and KPI metrics', () => {
    expect(
      normalizeCrmPreferences({ chartPeriod: 'x', draftLocale: 'de' })
    ).toEqual({ chartPeriod: '14d', draftLocale: 'auto' })
    expect(
      normalizeCrmKpis([
        { metric: 'leads_7d', target: -3 },
        { metric: 'unknown', target: 1 },
      ])
    ).toEqual([
      {
        id: 'kpi-1',
        title: 'Leads (last 7 days)',
        metric: 'leads_7d',
        operator: 'gte',
        target: 0,
      },
    ])
  })
})
