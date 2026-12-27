import { getAdminConfig } from '@shared_modules'

export function toastDurationMs() {
  return getAdminConfig().toast?.durationMs ?? 4000
}
