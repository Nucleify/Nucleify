import { adminNavIconSvg } from '../../../../utils/admin_nav_icons'
import type { Ctx } from '../types'

export function iconSvg(ctx: Ctx, label: string): string {
  return adminNavIconSvg(label)
}
