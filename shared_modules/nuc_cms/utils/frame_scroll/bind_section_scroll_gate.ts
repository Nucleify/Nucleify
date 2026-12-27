import { atSectionBottom } from './at_section_bottom'
import {
  END_SLACK_PX,
  MOBILE_MQ,
  PROGRAMMATIC_ATTR,
  SNAP_CSS,
} from './constants'
import { getScroller } from './get_scroller'
import { isProgrammaticScroll } from './is_programmatic_scroll'
import { isTall } from './is_tall'
import { leadingSection } from './leading_section'
import { panelsOf } from './panels_of'
import { sectionMaxScroll } from './section_max_scroll'

/**
 * Mobile snap gate for tall `.nuc-panel` sections only.
 * Mid tall section → snap off; at/past bottom (or short) → snap on.
 */
export function bindSectionScrollGate(root: HTMLElement): () => void {
  const scroller = getScroller(root)
  const mq = window.matchMedia(MOBILE_MQ)
  let snapHeld = false
  const observedPanels = new WeakSet<Element>()

  const applySnap = (on: boolean) => {
    const next = on ? SNAP_CSS : 'none'
    if (scroller.style.scrollSnapType === next && snapHeld === !on) return
    scroller.style.scrollSnapType = next
    snapHeld = !on
  }

  const resizeObserver = new ResizeObserver(() => sync())

  const observePanels = () => {
    for (const panel of panelsOf(scroller)) {
      if (observedPanels.has(panel)) continue
      observedPanels.add(panel)
      resizeObserver.observe(panel)
    }
  }

  const sync = () => {
    if (root.classList.contains('nuc-booting')) {
      return
    }
    observePanels()
    if (isProgrammaticScroll(scroller)) return

    if (!mq.matches) {
      scroller.style.removeProperty('scroll-snap-type')
      snapHeld = false
      return
    }

    const section = leadingSection(scroller)
    const hold =
      Boolean(section) &&
      isTall(scroller, section!) &&
      !atSectionBottom(scroller, section!)
    applySnap(!hold)
  }

  const clampDownGesture = (
    delta: number,
    fromScroll: number,
    prevent: () => void
  ) => {
    if (!mq.matches || delta <= 0) return
    const section = leadingSection(scroller)
    if (!section || !isTall(scroller, section)) return

    const max = sectionMaxScroll(scroller, section)
    if (fromScroll >= max - END_SLACK_PX) {
      applySnap(true)
      return
    }
    if (fromScroll + delta <= max) return

    prevent()
    applySnap(false)
    scroller.scrollTop = max
    applySnap(true)
  }

  let touchStartY = 0
  let touchStartScroll = 0

  const onWheel = (event: WheelEvent) => {
    clampDownGesture(event.deltaY, scroller.scrollTop, () =>
      event.preventDefault()
    )
  }

  const onTouchStart = (event: TouchEvent) => {
    touchStartY = event.touches[0]?.clientY ?? 0
    touchStartScroll = scroller.scrollTop
    sync()
  }

  const onTouchMove = (event: TouchEvent) => {
    const y = event.touches[0]?.clientY ?? touchStartY
    clampDownGesture(touchStartY - y, touchStartScroll, () =>
      event.preventDefault()
    )
  }

  const mutationObserver = new MutationObserver(() => {
    observePanels()
    sync()
  })
  mutationObserver.observe(scroller, {
    childList: true,
    subtree: false,
    attributes: true,
    attributeFilter: [PROGRAMMATIC_ATTR],
  })

  const listeners: Array<[string, EventListener, AddEventListenerOptions?]> = [
    ['scroll', sync, { passive: true }],
    ['scrollend', sync, { passive: true }],
    ['wheel', onWheel as EventListener, { passive: false }],
    ['touchstart', onTouchStart as EventListener, { passive: true }],
    ['touchmove', onTouchMove as EventListener, { passive: false }],
    ['touchend', sync, { passive: true }],
    ['touchcancel', sync, { passive: true }],
  ]
  for (const [type, handler, opts] of listeners) {
    scroller.addEventListener(type, handler, opts)
  }
  mq.addEventListener('change', sync)
  resizeObserver.observe(scroller)
  observePanels()
  sync()

  return () => {
    scroller.style.removeProperty('scroll-snap-type')
    snapHeld = false
    for (const [type, handler] of listeners) {
      scroller.removeEventListener(type, handler)
    }
    mq.removeEventListener('change', sync)
    resizeObserver.disconnect()
    mutationObserver.disconnect()
  }
}
