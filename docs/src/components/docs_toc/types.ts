import type { DocHeadingInterface } from '../../lib/types/interfaces'

export interface DocsTocProps {
  headings: DocHeadingInterface[]
  lang: string
}

export type FlatHeading = DocHeadingInterface & { depth: number }

export type TocCleanup = () => void

declare global {
  interface Window {
    __nucDocsToc?: boolean
  }
}
