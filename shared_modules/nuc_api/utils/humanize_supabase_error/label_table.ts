import { TABLE_LABELS } from './constants'

export function labelTable(table: string): string {
  return TABLE_LABELS[table] ?? table.replace(/_/g, ' ')
}
