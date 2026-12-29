/** Whether a CMS section should mount on the public page. */
export function isSectionVisible(
  props: Record<string, unknown> | null | undefined
): boolean {
  const value = props?.showSection
  if (value === false || value === 0 || value === '0' || value === 'false') {
    return false
  }
  return true
}
