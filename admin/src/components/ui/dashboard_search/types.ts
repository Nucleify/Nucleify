import type { AdminSearchHit } from '../../../utils/admin_search'

export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export type SearchHit = AdminSearchHit & { meta: string }

export interface DashboardSearchProps {
  lang: string
}
