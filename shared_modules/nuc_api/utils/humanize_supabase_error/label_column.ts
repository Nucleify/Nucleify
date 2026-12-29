import { COLUMN_LABELS } from './constants'

export function labelColumn(column: string): string {
  return COLUMN_LABELS[column] ?? column.replace(/_/g, ' ')
}
