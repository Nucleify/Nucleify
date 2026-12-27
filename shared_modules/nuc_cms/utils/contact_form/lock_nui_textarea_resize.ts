/**
 * nui-textarea defaults to `resize: vertical` in shadow CSS (no ::part).
 * Inject a one-shot style so the contact note cannot be drag-resized.
 */
export function lockNuiTextareaResize(
  host: HTMLElement | null | undefined
): void {
  if (!host) return

  const paint = (): boolean => {
    const root = host.shadowRoot
    if (!root) return false
    if (!root.querySelector('style[data-nuc-lock-resize]')) {
      const style = document.createElement('style')
      style.setAttribute('data-nuc-lock-resize', '')
      style.textContent = '.nui-textarea-input{resize:none!important}'
      root.appendChild(style)
    }
    return true
  }

  if (paint()) return
  void customElements.whenDefined('nui-textarea').then(() => {
    requestAnimationFrame(() => {
      if (!paint()) window.setTimeout(paint, 40)
    })
  })
}
