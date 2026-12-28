/**
 * Read a bundler-inlined public env value.
 * Keep `process.env.KEY` as a static member access so Vite/Next `define` / `env` can
 * replace it; wrap in try so Astro/Vite browsers without a `process` polyfill do not throw.
 */
export function readPublicEnv(read: () => string | undefined): string {
  try {
    const value = read()
    return value ? String(value) : ''
  } catch {
    return ''
  }
}
