import type { H3Event } from 'h3'
import { getCookie } from 'h3'

/** Debug helper: whether a named auth cookie exists on the request. */
export const peekAuthCookie = (
  event: H3Event,
  name: string
): string | undefined => getCookie(event, name)
