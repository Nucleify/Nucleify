import { RESPONSE_TIMESTAMPTZ_FIELDS } from './constants'
import { formatTimestamptzUtcSqlStyle } from './format_timestamptz_utc_sql_style'

export function formatRowResponseTimestamps(row: unknown): unknown {
  if (!row || typeof row !== 'object') return row
  const r = { ...(row as Record<string, unknown>) }
  for (const key of RESPONSE_TIMESTAMPTZ_FIELDS) {
    if (Object.hasOwn(r, key)) r[key] = formatTimestamptzUtcSqlStyle(r[key])
  }
  return r
}
