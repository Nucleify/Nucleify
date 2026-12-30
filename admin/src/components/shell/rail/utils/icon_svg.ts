import { adminNavIconSvg } from '@admin'
import type { Ctx } from '../types'

export function iconSvg(ctx: Ctx, label: string): string {
  return adminNavIconSvg(label)
}
