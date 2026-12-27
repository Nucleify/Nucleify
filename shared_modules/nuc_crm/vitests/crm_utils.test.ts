import { describe, expect, it } from 'vitest'

import { makeLead } from './lead_fixture'

import { CRM_DEFAULT_SLA, CRM_EMPTY_FILTERS } from '../constants/crm'
import {
  buildLeadsCsv,
  filterCrmLeads,
  getDuplicatePeers,
  getEstimateFollowupDue,
  groupDuplicateLeads,
  isLeadActionable,
  isReplyOverdue,
  normalizeLeadEmail,
  replyDueAt,
} from '../utils/crm'
import { scoreCrmLead } from '../utils/lead_score'

describe('reply SLA', () => {
  it('skips weekends when computing the reply due date', () => {
    expect(replyDueAt('2026-12-25T09:00:00.000Z', 1).toISOString()).toBe(
      '2026-12-28T09:00:00.000Z'
    )
  })

  it('marks new leads overdue after the SLA only', () => {
    const lead = makeLead({ created_at: '2026-12-21T10:00:00.000Z' })
    expect(isReplyOverdue(lead, new Date('2026-12-22T09:00:00Z'))).toBe(false)
    expect(isReplyOverdue(lead, new Date('2026-12-22T11:00:00Z'))).toBe(true)
    expect(
      isReplyOverdue(
        { ...lead, stage: 'replied' },
        new Date('2026-12-30T00:00:00Z')
      )
    ).toBe(false)
  })

  it('returns estimate follow-up milestones', () => {
    const lead = makeLead({
      stage: 'replied',
      estimate_email_sent_at: '2026-12-20T00:00:00.000Z',
    })
    const sla = CRM_DEFAULT_SLA
    expect(getEstimateFollowupDue(lead, new Date('2026-12-21'), sla)).toBe(null)
    expect(getEstimateFollowupDue(lead, new Date('2026-12-24'), sla)).toBe(
      'first'
    )
    expect(getEstimateFollowupDue(lead, new Date('2026-12-28'), sla)).toBe(
      'second'
    )
  })

  it('treats a past next action as actionable', () => {
    const lead = makeLead({
      stage: 'replied',
      next_action_at: '2026-12-22T00:00:00.000Z',
    })
    expect(isLeadActionable(lead, new Date('2026-12-23'))).toBe(true)
    expect(isLeadActionable(lead, new Date('2026-12-21'))).toBe(false)
  })
})

describe('duplicates', () => {
  const leads = [
    makeLead({ id: 'a', email: 'Alex@Example.com ' }),
    makeLead({
      id: 'b',
      email: 'alex@example.com',
      created_at: '2026-12-01T00:00:00Z',
    }),
    makeLead({ id: 'c', email: 'other@example.com' }),
    makeLead({ id: 'd', email: 'gone@anonymised.invalid' }),
    makeLead({ id: 'e', email: 'gone@anonymised.invalid' }),
  ]

  it('normalises emails and ignores anonymised ones', () => {
    expect(normalizeLeadEmail(' A@B.co ')).toBe('a@b.co')
    expect(normalizeLeadEmail('x@y.invalid')).toBe('')
    const groups = groupDuplicateLeads(leads)
    expect([...groups.keys()]).toEqual(['alex@example.com'])
    expect(groups.get('alex@example.com')?.map((l) => l.id)).toEqual(['b', 'a'])
  })

  it('lists peers of a lead', () => {
    expect(getDuplicatePeers(leads[0], leads).map((l) => l.id)).toEqual(['b'])
  })

  it('filters duplicates only', () => {
    const result = filterCrmLeads(leads, {
      ...CRM_EMPTY_FILTERS,
      duplicatesOnly: true,
    })
    expect(result.map((l) => l.id)).toEqual(['a', 'b'])
  })
})

describe('filterCrmLeads', () => {
  const leads = [
    makeLead({ id: 'a', lane: 'quote', size: 'M', quote_ref: 'NQ-2026-0001' }),
    makeLead({
      id: 'b',
      lane: 'referral',
      owner: 'Sam',
      utm: { utm_source: 'linkedin' },
      created_at: '2026-11-01T00:00:00Z',
    }),
  ]

  it('combines lane, owner, source, date and search', () => {
    const base = CRM_EMPTY_FILTERS
    expect(filterCrmLeads(leads, { ...base, lane: 'quote' })).toHaveLength(1)
    expect(filterCrmLeads(leads, { ...base, owner: 'Sam' })[0].id).toBe('b')
    expect(filterCrmLeads(leads, { ...base, source: 'none' })[0].id).toBe('a')
    expect(filterCrmLeads(leads, { ...base, from: '2026-12-01' })).toHaveLength(
      1
    )
    expect(filterCrmLeads(leads, { ...base, search: 'nq-2026' })[0].id).toBe(
      'a'
    )
  })
})

describe('buildLeadsCsv', () => {
  it('escapes cells with commas and quotes', () => {
    const csv = buildLeadsCsv([makeLead({ name: 'Doe, "J"' })])
    expect(csv.split('\n')[0]).toContain('created_at')
    expect(csv).toContain('"Doe, ""J"""')
  })
})

describe('scoreCrmLead', () => {
  it('scores stage, lane, intent and size', () => {
    expect(scoreCrmLead(makeLead({ stage: 'won' })).score).toBe(100)
    expect(scoreCrmLead(makeLead({ stage: 'lost' })).tier).toBe('cold')
    const hot = scoreCrmLead(
      makeLead({
        stage: 'discovery_call',
        lane: 'referral',
        message: 'What is the price?',
        size: 'XL',
      })
    )
    expect(hot.tier).toBe('hot')
    expect(hot.tags).toEqual(['Referral', 'Buying intent', 'Large budget'])
    expect(scoreCrmLead(makeLead()).tier).toBe('cold')
  })
})
