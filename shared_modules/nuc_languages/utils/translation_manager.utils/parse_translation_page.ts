import type { PaginatedResponse } from '../../types/api/translation/core/interfaces'
import type { NucTranslationObjectInterface } from '../../types/object/translation/interfaces'

export function parseTranslationPage(
  response: PaginatedResponse | null | undefined,
  page: number
): {
  rows: NucTranslationObjectInterface[]
  currentPage: number
  lastPage: number
  totalRows: number
} {
  const rows = response?.data ?? []
  return {
    rows,
    currentPage: response?.current_page ?? page,
    lastPage: response?.last_page ?? 1,
    totalRows: response?.total ?? rows.length,
  }
}
