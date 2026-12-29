import { shadowCssText } from './shadow_css_text'

/** True while nucleify-ui still has the pending-host placeholder sheet. */
export function isPendingShadow(root: ShadowRoot | null): boolean {
  if (!root || root.adoptedStyleSheets.length === 0) return true
  const css = shadowCssText(root)
  if (!css) return false
  return css.includes('visibility: hidden') && css.length < 120
}
