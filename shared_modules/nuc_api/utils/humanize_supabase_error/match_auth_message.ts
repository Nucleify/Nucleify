import { AUTH_MESSAGES } from './constants'

export function matchAuthMessage(message: string): string | null {
  if (AUTH_MESSAGES[message]) return AUTH_MESSAGES[message]

  for (const [key, value] of Object.entries(AUTH_MESSAGES)) {
    if (message.startsWith(key)) return value
  }

  return null
}
