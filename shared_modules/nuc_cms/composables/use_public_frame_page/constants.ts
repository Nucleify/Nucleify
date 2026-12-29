import type { FrameVariant } from '../use_frame_page'

export const DEFAULT_SITE_ORIGIN = 'https://dev.nucleify.io'

export const VARIANT_BY_SLUG: Record<string, FrameVariant> = {
  home: 'product',
  investor: 'pitch',
  'migrations-company': 'pitch',
  'thank-you': 'thankYou',
}
