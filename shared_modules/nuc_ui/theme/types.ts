import type { Palette, ThemeMode } from 'nucleify-ui/theme'

export type { Palette, ThemeMode }

export type SetupNuiOptions = {
  palette: Palette
  mode?: ThemeMode
  /** When true (default), toggle `p-dark` on html/body from `mode`. */
  syncDarkClass?: boolean
  /** When false, skip portable Google Fonts (Nuxt shells use @nuxtjs/google-fonts). */
  loadFonts?: boolean
}
