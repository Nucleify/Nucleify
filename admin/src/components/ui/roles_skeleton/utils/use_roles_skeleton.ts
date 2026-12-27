import type { Ctx } from '../types'
import { navName as navNameUtil } from './nav_name'
import { navSlug as navSlugUtil } from './nav_slug'
import { rowLabel as rowLabelUtil } from './row_label'

export function useRolesSkeleton() {
  const ctx: Ctx = {
    navName,
    navSlug,
    rowLabel,
  }

  function navName(i: number) {
    return navNameUtil(ctx, i)
  }

  function navSlug(i: number) {
    return navSlugUtil(ctx, i)
  }

  function rowLabel(i: number) {
    return rowLabelUtil(ctx, i)
  }

  return { navName, navSlug, rowLabel }
}
