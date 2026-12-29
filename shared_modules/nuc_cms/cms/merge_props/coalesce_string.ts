/** Prefer CMS string when the key is present (including ""); missing keys keep defaults. */
export function coalesceString(override: unknown, fallback: string): string {
  if (typeof override === 'string' && override.trim()) return override
  return fallback
}
