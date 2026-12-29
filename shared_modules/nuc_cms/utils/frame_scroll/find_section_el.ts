/** Resolve a panel by CMS `data-section-id` or semantic DOM `#id` / `#anchor`. */
export function findSectionEl(
  root: HTMLElement,
  sectionId: string
): HTMLElement | null {
  const safe =
    typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
      ? CSS.escape(sectionId)
      : sectionId.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
  return (
    root.querySelector<HTMLElement>(`[data-section-id="${safe}"]`) ||
    root.querySelector<HTMLElement>(`#${safe}`)
  )
}
