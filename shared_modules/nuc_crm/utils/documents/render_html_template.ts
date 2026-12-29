import { PLACEHOLDER_RE } from './constants'
import { escapeHtmlValue } from './escape_html_value'

/** Replaces `{{ key }}` with HTML-escaped values; unknown keys render empty. */
export function renderHtmlTemplate(
  html: string,
  values: Record<string, string>
): string {
  return html.replace(PLACEHOLDER_RE, (_match, rawKey: string) => {
    const value = values[rawKey.trim()]
    return value !== undefined ? escapeHtmlValue(value) : ''
  })
}
