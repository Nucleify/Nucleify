import { parseFontPreloadTags } from '../parse_font_preload_tags'

// Precompute once at startup to avoid re-generating tags on every request.
export const PRELOAD_TAGS = parseFontPreloadTags()
