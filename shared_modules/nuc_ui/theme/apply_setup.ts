import { applyDarkClass } from './apply_dark_class'
import type { SetupNuiOptions } from './types'

import { applyPreset } from 'nucleify-ui/theme'

/**
 * Apply nucleify-ui preset colors and mode.
 * Preset radii and transitions are left out: `tokens.css` and the hosts own them.
 */
export function applySetup(opts: SetupNuiOptions): void {
  const mode = opts.mode ?? 'dark'
  const syncDark = opts.syncDarkClass !== false

  if (opts.loadFonts !== false) {
    void import('../fonts').then(({ ensureGoogleFontsLinked }) => {
      ensureGoogleFontsLinked()
    })
  }

  applyDarkClass(document.documentElement, syncDark, mode === 'dark')
  applyDarkClass(document.body, syncDark, mode === 'dark')

  applyPreset(
    { ...opts.preset, tokens: { semantic: opts.preset.tokens.semantic } },
    { mode }
  )
}
