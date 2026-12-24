import type { ComputedRef, InjectionKey } from 'vue'

/** Placeholder text keyed by field name — shows the value used when a field is left empty. */
export const FIELD_PLACEHOLDERS_KEY: InjectionKey<
  ComputedRef<Record<string, string>>
> = Symbol('admin-field-placeholders')
