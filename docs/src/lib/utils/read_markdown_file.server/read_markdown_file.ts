import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { getBundledMarkdown } from '../markdown_bundle.generated'
import { resolveContentDir } from './resolve_content_dir'

export async function readMarkdownFile(
  lang: string,
  category: string,
  slug: string
): Promise<string> {
  const contentDir = resolveContentDir()
  const snakeCategory = category.replace(/-/g, '_')
  const snakeSlug = slug.replace(/-/g, '_')
  const filePath = join(contentDir, lang, snakeCategory, `${snakeSlug}.md`)
  const directPath = join(contentDir, lang, category, `${slug}.md`)

  // Prefer on-disk content/ (source of truth). Fall back to the client bundle.
  if (existsSync(filePath)) {
    return readFile(filePath, 'utf-8')
  }
  if (existsSync(directPath)) {
    return readFile(directPath, 'utf-8')
  }

  const bundled =
    getBundledMarkdown(lang, category, slug) ??
    getBundledMarkdown(lang, snakeCategory, snakeSlug) ??
    getBundledMarkdown(lang, category, snakeSlug) ??
    getBundledMarkdown(lang, snakeCategory, slug)
  if (bundled !== null) {
    return bundled
  }

  return readFile(filePath, 'utf-8')
}
