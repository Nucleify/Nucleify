import { getCrmDocumentLocale } from './get_crm_document_locale'

import type {
  CrmDocumentKind,
  CrmLocale,
  NucCrmDocumentInterface,
} from '../../types/crm'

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
