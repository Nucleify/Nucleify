import { awaitBrandFonts } from './await_brand_fonts'

/** Kick font fetch without blocking (non-boot callers). */
export function warmBrandFonts(): void {
  void awaitBrandFonts(400)
}
