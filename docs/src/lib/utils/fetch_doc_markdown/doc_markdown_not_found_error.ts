export function docMarkdownNotFoundError(
  lang: string,
  category: string,
  slug: string
): string {
  return `Documentation markdown not found: ${lang}/${category}/${slug}.md`
}
