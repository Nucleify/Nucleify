import { isPlainObject } from './is_plain_object'

export function buildDataPayload(
  body: Record<string, unknown>
): Record<string, unknown> {
  if (isPlainObject(body.data)) return { ...body.data }
  const data: Record<string, unknown> = {}
  if (Array.isArray(body.sections)) {
    data.version = Number(body.version ?? 1)
    data.sections = body.sections
  }
  if (Array.isArray(body.body)) data.body = body.body
  if (body.excerpt !== undefined) data.excerpt = body.excerpt
  if (body.featuredImage !== undefined) data.featuredImage = body.featuredImage
  if (body.enableIris !== undefined) data.enableIris = body.enableIris
  if (body.showMenu !== undefined) data.showMenu = body.showMenu
  if (body.menuSlug !== undefined) {
    data.menuSlug = String(body.menuSlug ?? '').trim() || 'primary'
  }
  if (body.showRail !== undefined) data.showRail = body.showRail
  if (body.showShear !== undefined) data.showShear = body.showShear
  if (body.showFooter !== undefined) data.showFooter = body.showFooter
  if (body.footerMenuSlug !== undefined) {
    data.footerMenuSlug = String(body.footerMenuSlug ?? '').trim()
  }
  if (body.footerTemplate !== undefined) {
    data.footerTemplate = String(body.footerTemplate ?? '').trim() || 'home'
  }
  if (isPlainObject(body.seo)) data.seo = body.seo
  if (isPlainObject(body.layout)) Object.assign(data, body.layout)
  return data
}
