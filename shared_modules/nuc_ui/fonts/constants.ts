/**
 * Same families/weights as web/.config/nuxt/fonts-icon.ts.
 * Load via <link> in document head - never CSS @import inside a bundle.
 */
export const NUC_GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;600&family=JetBrains+Mono:wght@600;700&display=swap'

/** Plain HTML for Vite/Astro index heads. */
export const NUC_GOOGLE_FONTS_LINK_HTML = [
  '<link rel="preconnect" href="https://fonts.googleapis.com" />',
  '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />',
  `<link rel="stylesheet" href="${NUC_GOOGLE_FONTS_HREF}" />`,
].join('\n    ')
