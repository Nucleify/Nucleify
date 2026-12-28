import { decodeHtmlEntities } from './decode_html_entities'

export function headingInnerToPlain(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '$1')
      .replace(/<[^>]+>/g, ''),
  ).trim()
}
