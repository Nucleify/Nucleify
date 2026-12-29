import { setVar } from './set_var'

export function setIrisRadius(root: HTMLElement, value: string): void {
  setVar(root, '--frame-iris', value)
}
