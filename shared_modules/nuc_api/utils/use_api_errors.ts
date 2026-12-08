import { resolveErrorMessage } from './resolve_error_message'
import { flashToast } from './use_toast'

import type { UseApiErrorsInterface } from '../types/errors/interfaces'
import type { ErrorResponseInterface } from '../types/errors/variables'

export function apiErrors(
  error: ErrorResponseInterface | Error | unknown
): never {
  const message = resolveErrorMessage(error)

  if (typeof window !== 'undefined') {
    try {
      flashToast(message, 'error')
      if (
        error &&
        typeof error === 'object' &&
        'data' in error &&
        (error as { data?: { errors?: string } }).data?.errors
      ) {
        setTimeout(() => {
          document
            .querySelector('.p-toast-summary')
            ?.classList.add('validation-errors')
        })
      }
    } catch {
      console.error(message, error)
    }
  }

  throw error
}

export function useApiErrors(): UseApiErrorsInterface {
  return { apiErrors }
}
