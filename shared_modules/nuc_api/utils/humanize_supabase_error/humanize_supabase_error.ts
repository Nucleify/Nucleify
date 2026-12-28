import { CODE_MESSAGES } from './constants'
import { matchAuthMessage } from './match_auth_message'
import { matchMessage } from './match_message'
import type { SupabaseErrorLike } from './types'

export function humanizeSupabaseError(
  error: SupabaseErrorLike | string
): string {
  const payload =
    typeof error === 'string'
      ? { message: error }
      : { ...error, message: error.message?.trim() ?? '' }

  if (!payload.message) return 'Something went wrong. Please try again.'

  const authMessage = matchAuthMessage(payload.message)
  if (authMessage) return authMessage

  if (payload.code && CODE_MESSAGES[payload.code]) {
    const patternMessage = matchMessage(payload.message)
    if (patternMessage) return patternMessage
    return CODE_MESSAGES[payload.code]
  }

  const patternMessage = matchMessage(payload.message)
  if (patternMessage) return patternMessage

  if (/^[A-Z0-9_]+:/.test(payload.message)) {
    return 'Something went wrong. Please try again.'
  }

  if (
    payload.message.includes('violates') ||
    payload.message.includes('constraint') ||
    payload.message.includes('relation "')
  ) {
    return 'Something went wrong. Please try again.'
  }

  return payload.message
}
