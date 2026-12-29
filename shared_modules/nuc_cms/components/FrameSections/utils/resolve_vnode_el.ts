import type { VNode } from 'vue'

export function resolveVnodeEl(vnode: VNode): HTMLElement | null {
  let node: VNode | null | undefined = vnode
  // Async / stateful wrappers may nest before the real element root.
  while (node && (node.el == null || (node.el as Node).nodeType !== 1)) {
    const kids: unknown = node.component?.subTree
      ? [node.component.subTree]
      : node.children
    if (!Array.isArray(kids) || !kids.length) break
    node = kids.find((k): k is VNode => !!k && typeof k === 'object') ?? null
  }
  const el = node?.el as HTMLElement | null | undefined
  return el && el.nodeType === 1 ? el : null
}
