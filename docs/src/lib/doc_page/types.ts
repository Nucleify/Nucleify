import type { DocHeadingInterface } from '../types/interfaces'

export interface DocPageProps {
  title: string
  categoryName: string
  html: string
  headings: DocHeadingInterface[]
}
