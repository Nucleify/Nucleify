import type { CrmLocale, NucCrmDocumentInterface } from '../../types/crm'

export function getCrmDocumentLocale(
  doc: Pick<NucCrmDocumentInterface, 'title' | 'file_name'>
): CrmLocale {
  return /\(pl\)/i.test(doc.title) || /-pl\.(html|pdf)$/i.test(doc.file_name)
    ? 'pl'
    : 'en'
}
