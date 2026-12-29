/**
 * Client-only Lit element registration for nucleify-ui `nui-*` tags.
 * Use `ensureNuiRegistered()` - never static-import components (SSR would double-register).
 *
 * Resolves only after every listed tag is defined (customElements.whenDefined)
 * and constructable shadow stylesheets have settled (nucleify-ui applies a
 * temporary `:host { visibility: hidden }` sheet until CSS loads). Shells that
 * gate first paint on this promise avoid input/button layout jumps.
 */
import { NUI_TAGS } from './constants'
import { nuiRegisterState } from './state'
import { warmNuiShadowStyles } from './warm_nui_shadow_styles'

export function ensureNuiRegistered(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve()
  if (nuiRegisterState.registered) return Promise.resolve()
  if (!nuiRegisterState.loading) {
    nuiRegisterState.loading = Promise.all([
      import('nucleify-ui/components/nui-button'),
      import('nucleify-ui/components/nui-chart'),
      import('nucleify-ui/components/nui-icon'),
      import('nucleify-ui/components/nui-checkbox'),
      import('nucleify-ui/components/nui-data-table'),
      import('nucleify-ui/components/nui-dialog'),
      import('nucleify-ui/components/nui-input-text'),
      import('nucleify-ui/components/nui-select'),
      import('nucleify-ui/components/nui-textarea'),
      import('nucleify-ui/components/nui-toast'),
    ])
      .then(() =>
        Promise.all(NUI_TAGS.map((tag) => customElements.whenDefined(tag)))
      )
      .then(() => warmNuiShadowStyles())
      .then(() => {
        nuiRegisterState.registered = true
      })
  }
  return nuiRegisterState.loading
}
