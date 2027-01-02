import type { SetupNuiOptions } from './types'

import { applyPreset } from 'nucleify-ui/theme'

/**
 * Apply nucleify-ui preset colors in dark mode.
 * Preset radii and transitions are left out: host styles own them.
 */
export function applySetup(opts: SetupNuiOptions): void {
  if (opts.loadFonts !== false) {
    void import('../fonts').then(({ ensureGoogleFontsLinked }) => {
      ensureGoogleFontsLinked()
    })
  }

  document.documentElement.classList.add('p-dark')
  document.body.classList.add('p-dark')

  applyPreset(
    { ...opts.preset, tokens: { semantic: opts.preset.tokens.semantic } },
    { mode: 'dark' }
  )
  // nucleify-ui writes 85%/50% on dark prism; nui-rainbow and the landing use 55%/52%.
  if (opts.preset.name === 'prism') {
    document.body.style.setProperty('--nui-rainbow-saturation', '55%')
    document.body.style.setProperty('--nui-rainbow-lightness', '52%')
  }
}
