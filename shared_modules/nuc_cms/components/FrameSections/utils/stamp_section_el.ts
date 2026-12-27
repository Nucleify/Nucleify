import type { VNode } from 'vue'

import { resolveVnodeEl } from './resolve_vnode_el'

export function stampSectionEl(
  vnode: VNode,
  sectionId: string,
  anchor: string
): void {
  const el = resolveVnodeEl(vnode)
  if (!el) return
  el.id = anchor
  el.setAttribute('data-section-id', sectionId)
}
