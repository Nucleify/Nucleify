import { applyDarkClass } from './apply_dark_class'
import type { SetupNuiOptions } from './types'

import { applyTheme } from 'nucleify-ui/theme'

/**
 * Apply nucleify-ui palette/mode.
 * Registers Lit elements on the client before applying theme.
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

  applyTheme(opts.palette, mode)
}
