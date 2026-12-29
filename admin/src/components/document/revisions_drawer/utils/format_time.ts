import type { Ctx } from '../types'

export function formatTime(ctx: Ctx, value: string) {
  try {
    return new Date(value).toLocaleString()
  } catch {
    return value
  }
}
