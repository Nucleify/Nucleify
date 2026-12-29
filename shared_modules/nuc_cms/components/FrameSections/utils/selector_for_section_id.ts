export function selectorForSectionId(sectionId: string): string {
  const safe =
    typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
      ? CSS.escape(sectionId)
      : sectionId.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
  return `[data-section-id="${safe}"]`
}
