import type { AnimeApi } from './types'
import { type Revertible, setVar } from '../frame_motion'

export function bindMagneticPointer(
  root: HTMLElement,
  animate: AnimeApi['animate'],
  cleanups: Array<() => void>
): void {
  setVar(root, '--frame-mx', '0')
  setVar(root, '--frame-my', '0')
  const current = { x: 0, y: 0 }
  let moveAnim: Revertible | undefined

  const onMove = (event: PointerEvent) => {
    const w = window.innerWidth || 1
    const h = window.innerHeight || 1
    const tx = (event.clientX / w) * 2 - 1
    const ty = (event.clientY / h) * 2 - 1
    moveAnim?.pause?.()
    moveAnim = animate(current, {
      x: tx,
      y: ty,
      duration: 900,
      ease: 'outElastic',
      onUpdate: () => {
        setVar(root, '--frame-mx', current.x.toFixed(3))
        setVar(root, '--frame-my', current.y.toFixed(3))
      },
    })
  }

  const onLeave = () => {
    moveAnim?.pause?.()
    moveAnim = animate(current, {
      x: 0,
      y: 0,
      duration: 1100,
      ease: 'outExpo',
      onUpdate: () => {
        setVar(root, '--frame-mx', current.x.toFixed(3))
        setVar(root, '--frame-my', current.y.toFixed(3))
      },
    })
  }

  root.addEventListener('pointermove', onMove)
  root.addEventListener('pointerleave', onLeave)
  cleanups.push(() => {
    root.removeEventListener('pointermove', onMove)
    root.removeEventListener('pointerleave', onLeave)
    moveAnim?.pause?.()
  })
}
