import { humanizeAdminError } from './humanize_admin_error'
import { push } from './push'

export function useToast() {
  return {
    success: (message: string) => push(message, 'success'),
    error: (message: unknown, fallback?: string) =>
      push(humanizeAdminError(message, fallback), 'error'),
    info: (message: string) => push(message, 'info'),
    dismiss: (_id?: number | string) => {
      // nui-toast owns dismiss UI; keep no-op for API compatibility
    },
  }
}
