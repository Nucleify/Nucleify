import { bindShellSectionReveal } from './bind_shell_section_reveal'
import { whenFrameScrollReady } from './when_frame_scroll_ready'
import { isQuietBoot, q } from '../frame_motion'

import type { FrameSectionRevealSpec } from '../../types/frame'

/**
 * Bind reveals for static shells that cannot call section onMounted.
 * `select` is queried under `root`; reveal selectors are relative to that section.
 */
export async function bindShellSectionReveals(
  root: HTMLElement,
  entries: Array<{ select: string; reveal: FrameSectionRevealSpec }>,
  cleanups: Array<() => void>,
  compactMaxWidth = 960
): Promise<void> {
  if (isQuietBoot() || root.classList.contains('nuc-static')) return
  await whenFrameScrollReady(root)
  for (const entry of entries) {
    const section = q(root, entry.select)
    if (!section) continue
    await bindShellSectionReveal(
      root,
      section,
      entry.reveal,
      cleanups,
      compactMaxWidth
    )
  }
}
