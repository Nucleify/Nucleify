import { scriptKey } from './script_key'

export async function activateScripts(root: ParentNode): Promise<void> {
  const seen = window.__nucDocsScripts!
  const pending: Promise<void>[] = []

  root.querySelectorAll('script').forEach((old) => {
    const type = old.getAttribute('type')
    if (type && type !== 'module' && type !== 'text/javascript') return
    if (old.textContent?.includes('__nucDocsSoftNav')) {
      old.remove()
      return
    }

    const key = scriptKey(old)
    if (seen.has(key)) {
      old.remove()
      return
    }
    seen.add(key)

    const next = document.createElement('script')
    for (const attr of old.attributes) next.setAttribute(attr.name, attr.value)
    next.textContent = old.textContent
    pending.push(
      new Promise<void>((resolve) => {
        next.addEventListener('load', () => resolve(), { once: true })
        next.addEventListener('error', () => resolve(), { once: true })
        setTimeout(() => resolve(), 0)
      }),
    )
    old.replaceWith(next)
  })

  if (!pending.length) return
  await Promise.all(pending)
  await new Promise<void>((r) => requestAnimationFrame(() => r()))
}
