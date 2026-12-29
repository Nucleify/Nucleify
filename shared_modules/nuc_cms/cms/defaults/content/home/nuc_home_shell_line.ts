import { NUC_HOME_SHELLS } from './constants'

export function nucHomeShellLine(): string {
  return NUC_HOME_SHELLS.map((shell) => shell.label).join(' · ')
}
