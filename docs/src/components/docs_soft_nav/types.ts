  declare global {
interface Window {
  __nucDocsSoftNav?: boolean
  __nucDocsScripts?: Set<string>
}
  }

export type SoftState = { softNav?: boolean }
export type CacheEntry = { html: string; url: string }
