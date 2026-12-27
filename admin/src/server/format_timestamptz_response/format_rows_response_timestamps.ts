import { formatRowResponseTimestamps } from './format_row_response_timestamps'

export function formatRowsResponseTimestamps(rows: unknown[]): unknown[] {
  return rows.map(formatRowResponseTimestamps)
}
