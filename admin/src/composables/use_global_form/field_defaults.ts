import type { FieldConfig } from '@shared_modules'

export function fieldDefaults(fields?: FieldConfig[]): Record<string, unknown> {
  const defaults: Record<string, unknown> = {}
  for (const f of fields ?? []) {
    if ('name' in f && f.name && 'defaultValue' in f && f.defaultValue !== undefined) {
      defaults[f.name] = structuredClone(f.defaultValue)
    }
  }
  return defaults
}
