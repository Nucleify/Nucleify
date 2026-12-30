import type { Preset, ThemeMode } from 'nucleify-ui/theme'

export type SetupNuiOptions = {
  /** Color preset, e.g. `prism` from `nucleify-ui/themes/prism`. */
  preset: Preset
  mode?: ThemeMode
  /** When true (default), toggle `p-dark` on html/body from `mode`. */
  syncDarkClass?: boolean
  /** When false, skip portable Google Fonts (Nuxt shells use @nuxtjs/google-fonts). */
  loadFonts?: boolean
}
