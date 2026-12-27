import type { ContactFormError } from './types'

export function validationError(
  field: string,
  message: string
): ContactFormError {
  return {
    ok: false,
    statusCode: 422,
    statusMessage: 'Validation error.',
    data: {
      success: false,
      error: 'Validation error.',
      errors: { [field]: [message] },
    },
  }
}
