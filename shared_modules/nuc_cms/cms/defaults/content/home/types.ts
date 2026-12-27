import type { NUC_HOME_SECTIONS } from './constants'

export interface NucHomePillar {
  icon: string
  index: string
  title: string
  description: string
  outcome: string
  proof: string
}

export interface NucHomeShell {
  id: string
  label: string
  detail: string
  icon: string
  color: string
}

export interface NucHomeShellArc {
  id: string
  label: string
  d: string
  color: string
}

export interface NucHomeStackItem {
  label: string
  icon: string
  color: string
  command: string
  adminCommand: string
  cliCommand: string
}

export interface NucHomeHeroShell {
  id: string
  label: string
  command: string
  result: string
  icon: string
  color: string
}

export type NucHomeModuleLaneId = 'sdk' | 'data' | 'ui'

export interface NucHomeModuleLane {
  id: NucHomeModuleLaneId
  title: string
  path: string
  detail: string
}

export interface NucHomeModule {
  id: string
  name: string
  icon: string
  note: string
  lanes: NucHomeModuleLane[]
}

export type NucHomeSectionId = (typeof NUC_HOME_SECTIONS)[number]['id']

export interface NucHomeCompilerNode {
  id: string
  label: string
  icon: string
  color: string
  command: string
  file: string
  snippet: string[]
  /** Percent position in the graph stage (0-100). */
  x: number
  y: number
}
