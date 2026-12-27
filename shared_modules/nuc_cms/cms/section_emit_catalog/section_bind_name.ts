/** `sections/thank_you` → `ThankYouSection` */
export function sectionBindName(webComponentKey: string): string {
  const slug = webComponentKey.replace(/^sections\//, '')
  const pascal = slug
    .split(/[_/]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')
  return `${pascal}Section`
}
