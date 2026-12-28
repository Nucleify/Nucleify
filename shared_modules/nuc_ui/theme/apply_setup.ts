import { applyShellClasses } from './apply_shell_classes'
import type { SetupNuiOptions } from './types'

import { applyTheme } from 'nucleify-ui/theme'

/**
 * Apply shell class + nucleify-ui palette/mode.
 * Registers Lit elements on the client before applying theme.
 */
export function applySetup(opts: SetupNuiOptions): void {
  const mode = opts.mode ?? 'dark'
  const syncDark = opts.syncDarkClass !== false
  const shell = opts.palette === 'next' ? 'nuc-next' : 'nuc-nuxt'

  if (opts.loadFonts !== false) {
    void import('../fonts').then(({ ensureGoogleFontsLinked }) => {
      ensureGoogleFontsLinked()
    })
  }

  applyShellClasses(document.documentElement, shell, syncDark, mode === 'dark')
  applyShellClasses(document.body, shell, syncDark, mode === 'dark')

  applyTheme(opts.palette, mode)
}
