import type { Preset } from 'nucleify-ui/theme'

export type SetupNuiOptions = {
  /** Color preset, e.g. `prism` from `nucleify-ui/themes/prism`. */
  preset: Preset
  /** When false, skip portable Google Fonts (Nuxt shells use @nuxtjs/google-fonts). */
  loadFonts?: boolean
}
