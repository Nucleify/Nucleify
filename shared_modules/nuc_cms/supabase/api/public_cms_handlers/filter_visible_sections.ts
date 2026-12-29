export function filterVisibleSections(rawSections: unknown[]): unknown[] {
  return rawSections.filter((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return false
    const props = (item as { props?: unknown }).props
    if (!props || typeof props !== 'object' || Array.isArray(props)) return true
    const show = (props as { showSection?: unknown }).showSection
    return !(show === false || show === 0 || show === '0' || show === 'false')
  })
}
