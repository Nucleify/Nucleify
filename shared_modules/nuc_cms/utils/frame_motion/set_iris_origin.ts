import { setVar } from './set_var'

/** CSS defaults only - no layout reads (avoids boot forced reflow). */
export function setIrisOrigin(root: HTMLElement, compact: boolean): void {
  const origin = compact ? { x: '12%', y: '18%' } : { x: '18%', y: '40%' }
  setVar(root, '--frame-iris-x', origin.x)
  setVar(root, '--frame-iris-y', origin.y)
}
