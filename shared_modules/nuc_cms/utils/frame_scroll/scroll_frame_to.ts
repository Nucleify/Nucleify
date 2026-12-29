import { scrollSection } from './scroll_section'

/** Scroll the marketing frame to a section id (CTA / next helpers). */
export function scrollFrameTo(sectionId: string): void {
  if (!import.meta.client) return
  const root = document.querySelector<HTMLElement>('.nuc-frame')
  if (!root) return
  scrollSection(root, sectionId)
}
