export function getWebOrigin(): string {
  const config = useRuntimeConfig()
  return (
    String((config.public as { webOrigin?: string }).webOrigin || '').replace(
      /\/$/,
      ''
    ) || 'https://dev.nucleify.io'
  )
}
