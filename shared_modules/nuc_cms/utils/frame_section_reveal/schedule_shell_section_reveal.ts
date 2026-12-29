import { bindShellSectionReveal } from './bind_shell_section_reveal'
import { whenFrameScrollReady } from './when_frame_scroll_ready'
import { isQuietBoot } from '../frame_motion'

import type { FrameSectionRevealSpec } from '../../types/frame'

/**
 * Wait for shell scroll-ready, then bind this section's reveal.
 * Call from the section that owns the motion config.
 */
export function scheduleShellSectionReveal(
  section: HTMLElement,
  spec: FrameSectionRevealSpec,
  compactMaxWidth = 960
): () => void {
  const shell = section.closest('.nuc-frame') as HTMLElement | null
  if (!shell) return () => undefined
  if (isQuietBoot() || shell.classList.contains('nuc-static')) {
    return () => undefined
  }

  let stopped = false
  const cleanups: Array<() => void> = []

  void whenFrameScrollReady(shell).then(() => {
    if (stopped) return
    void bindShellSectionReveal(shell, section, spec, cleanups, compactMaxWidth)
  })

  return () => {
    stopped = true
    for (const fn of cleanups.reverse()) fn()
  }
}
