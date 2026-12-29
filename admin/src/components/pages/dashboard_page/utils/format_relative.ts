export function formatRelative(value?: string) {
  if (!value) return ''
  try {
    const date = new Date(value)
    const diffMs = date.getTime() - Date.now()
    const abs = Math.abs(diffMs)
    const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
    const minute = 60_000
    const hour = 60 * minute
    const day = 24 * hour
    if (abs < hour) return rtf.format(Math.round(diffMs / minute), 'minute')
    if (abs < day) return rtf.format(Math.round(diffMs / hour), 'hour')
    if (abs < 14 * day) return rtf.format(Math.round(diffMs / day), 'day')
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return value
  }
}
