import type { Ctx, RevisionsDrawerEmit } from '../types'
import { formatTime as formatTimeUtil } from './format_time'

export function useRevisionsDrawer(emit: RevisionsDrawerEmit) {
  const ctx: Ctx = {
    emit,
    formatTime,
  }

  function formatTime(value: string) {
    return formatTimeUtil(ctx, value)
  }

  return { formatTime }
}
