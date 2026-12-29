import { prefersReducedMotion } from './prefers_reduced_motion'
import { isAutomatedAudit } from '../is_lab'

export function isQuietBoot(): boolean {
  return prefersReducedMotion() || isAutomatedAudit()
}
