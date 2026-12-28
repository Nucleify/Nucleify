export function getDocMarkdownApiPath(
  lang: string,
  category: string,
  slug: string
): string {
  return `/api/docs/markdown/${lang}/${category}/${slug}`
}
