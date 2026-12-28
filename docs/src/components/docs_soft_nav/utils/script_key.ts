export function scriptKey(el: HTMLScriptElement): string {
  if (el.src) return `src:${el.src}`
  return `inline:${el.textContent ?? ''}`
}
