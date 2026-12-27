import type {
  CrmDocumentKind,
  CrmLocale,
  NucCrmDocumentInterface,
  NucCrmLeadInterface,
} from '../types/crm'

const PLACEHOLDER_RE = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g

export function getCrmDocumentLocale(
  doc: Pick<NucCrmDocumentInterface, 'title' | 'file_name'>
): CrmLocale {
  return /\(pl\)/i.test(doc.title) || /-pl\.(html|pdf)$/i.test(doc.file_name)
    ? 'pl'
    : 'en'
}

export function extractPlaceholders(html: string): string[] {
  const seen = new Set<string>()
  for (const match of html.matchAll(PLACEHOLDER_RE)) {
    const key = match[1]?.trim()
    if (key) seen.add(key)
  }
  return [...seen]
}

function escapeHtmlValue(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

/** Replaces `{{ key }}` with HTML-escaped values; unknown keys render empty. */
export function renderHtmlTemplate(
  html: string,
  values: Record<string, string>
): string {
  return html.replace(PLACEHOLDER_RE, (_match, rawKey: string) => {
    const value = values[rawKey.trim()]
    return value !== undefined ? escapeHtmlValue(value) : ''
  })
}

export function defaultLeadTemplateValues(
  lead: Pick<
    NucCrmLeadInterface,
    'name' | 'email' | 'company' | 'quote_ref' | 'size' | 'answers'
  >,
  now = new Date()
): Record<string, string> {
  const today = now.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
  return {
    name: lead.name || '',
    client: lead.name || '',
    email: lead.email || '',
    company: lead.company || '',
    quote_ref: lead.quote_ref || '',
    reference: lead.quote_ref || '',
    size: lead.size || '',
    source: lead.answers?.source || '',
    target: lead.answers?.target || '',
    date: today,
  }
}

export function filterCrmDocuments(
  docs: NucCrmDocumentInterface[],
  filter: {
    kind: 'all' | CrmDocumentKind
    locale?: 'all' | CrmLocale
    search: string
  }
): NucCrmDocumentInterface[] {
  const query = filter.search.trim().toLowerCase()
  return docs.filter((doc) => {
    if (filter.kind !== 'all' && doc.kind !== filter.kind) return false
    if (
      filter.locale &&
      filter.locale !== 'all' &&
      getCrmDocumentLocale(doc) !== filter.locale
    ) {
      return false
    }
    if (
      query &&
      ![doc.title, doc.description, doc.file_name, ...doc.placeholders].some(
        (value) => value.toLowerCase().includes(query)
      )
    ) {
      return false
    }
    return true
  })
}

export function slugifyFileName(title: string, ext: 'html' | 'pdf'): string {
  const base = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\(pl\)/g, 'pl')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return `${base || 'document'}.${ext}`
}
