import { labelColumn } from './label_column'
import { labelTable } from './label_table'

export function matchMessage(message: string): string | null {
  const patterns: Array<{
    regex: RegExp
    format: (...args: string[]) => string
  }> = [
    {
      regex:
        /null value in column "([^"]+)" of relation "([^"]+)" violates not-null constraint/i,
      format: (column, table) => {
        if (table === 'user_profiles' && column === 'id') {
          return 'Unable to create user. A user account must exist before adding a profile.'
        }
        return `${labelColumn(column)} is required.`
      },
    },
    {
      regex: /Key \(([^)]+)\)=\([^)]+\) already exists/i,
      format: (column) => {
        if (column === 'email') {
          return 'A user with this email already exists.'
        }
        return `${labelColumn(column)} is already in use.`
      },
    },
    {
      regex: /duplicate key value violates unique constraint/i,
      format: () => 'This value already exists.',
    },
    {
      regex: /violates foreign key constraint/i,
      format: () => 'This operation references a record that does not exist.',
    },
    {
      regex: /violates check constraint/i,
      format: () => 'The provided value is invalid.',
    },
    {
      regex: /violates row-level security policy/i,
      format: () => 'You do not have permission to perform this action.',
    },
    {
      regex: /permission denied for (?:table|relation) "([^"]+)"/i,
      format: (table) =>
        `You do not have permission to access ${labelTable(table)}.`,
    },
    {
      regex: /invalid input syntax for type ([^:]+)/i,
      format: (type) => `Invalid ${type.trim()} value.`,
    },
    {
      regex: /relation "([^"]+)" does not exist/i,
      format: (table) => `${labelTable(table)} is not available.`,
    },
    {
      regex: /JWT expired/i,
      format: () => 'Your session has expired. Please sign in again.',
    },
    {
      regex: /The resource already exists/i,
      format: () => 'This file already exists.',
    },
    {
      regex: /Bucket not found/i,
      format: () => 'File storage is not available.',
    },
    {
      regex: /Payload too large/i,
      format: () => 'The file is too large.',
    },
    {
      regex: /new row violates row-level security/i,
      format: () => 'You do not have permission to perform this action.',
    },
  ]

  for (const { regex, format } of patterns) {
    const match = message.match(regex)
    if (match) return format(...match.slice(1))
  }

  return null
}
