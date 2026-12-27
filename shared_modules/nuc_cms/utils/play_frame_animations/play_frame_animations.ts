import { loadAnime } from './load_anime'
import { runMarketingMotion } from './run_marketing_motion'
import { runThankYouMotion } from './run_thank_you_motion'
import { shellBootState } from './shell_boot_state'
import {
  awaitBrandFonts,
  isQuietBoot,
  setIrisRadius,
  settleNoIrisShell,
} from '../frame_motion'
import {
  clearShellScrollReady,
  markShellScrollReady,
} from '../frame_section_reveal'

import type { FrameBootOptions } from '../../types/frame'

/**
 * Shell boot only (iris, hero assemble / thank-you assemble).
 * Scroll reveals are owned by sections via `useFrameSectionReveal`.
 * Pass page-specific selectors / cipher / iris via `options` (see `frame/frame_boot.ts`).
 * Boot seq guards shell classes so a stale stop() cannot strip a newer boot.
 */
export async function playFrameAnimations(
  root: HTMLElement,
  options: FrameBootOptions,
  extras?: { enableIris?: boolean }
): Promise<() => void> {
  const cleanups: Array<() => void> = []
  clearShellScrollReady(root)
  const bootSeq = ++shellBootState.seq
  root.dataset.shellBoot = String(bootSeq)

  const ownsBoot = () => root.dataset.shellBoot === String(bootSeq)

  const finishBoot = () => {
    if (!ownsBoot()) return
    setIrisRadius(root, '165%')
    root.classList.remove('nuc-booting', 'nuc-iris-live')
    root.classList.add('nuc-ready')
    // Drop boot flags so CSS cannot yank --frame-iris back to 0% (grid mask).
    const html = document.documentElement
    html.classList.remove('nuc-iris-boot', 'nuc-iris-armed')
    delete html.dataset.nucIrisArmed
    html.dataset.nucBooted = '1'
  }

  const releaseBootClasses = () => {
    if (!ownsBoot()) return
    root.classList.remove('nuc-booting', 'nuc-iris-live', 'nuc-static')
  }

  const html = document.documentElement
  const hasEverBooted = html.dataset.nucBooted === '1'
  const irisOff =
    extras?.enableIris === false ||
    options.enableIris === false ||
    root.classList.contains('nuc-no-iris') ||
    root.dataset.irisEnabled === 'false'

  if (hasEverBooted || isQuietBoot()) {
    setIrisRadius(root, '165%')
    finishBoot()
    if (isQuietBoot() && options.quietAddsStatic && ownsBoot()) {
      root.classList.add('nuc-static')
    } else {
      settleNoIrisShell(root)
    }
    markShellScrollReady(root)
    return () => {
      clearShellScrollReady(root)
      releaseBootClasses()
    }
  }

  // Keep iris closed + opacity 0 until anime + brand font are ready.
  // Arming `.nuc-booting` too early flashes full UI on slow Safari/Firefox.
  // Drop a stub `.nuc-ready` first (empty preview boot) so iris can re-arm.
  root.classList.remove('nuc-booting', 'nuc-ready', 'nuc-static')
  if (irisOff) {
    html.classList.remove('nuc-iris-boot', 'nuc-iris-armed')
    delete html.dataset.nucIrisArmed
    setIrisRadius(root, '165%')
  } else {
    html.classList.add('nuc-iris-boot')
    setIrisRadius(root, '0%')
  }

  // Preload motion deps while section stays opacity 0.
  const anime = await loadAnime(cleanups)
  await awaitBrandFonts(1200)
  if (!ownsBoot()) return () => undefined

  root.classList.add('nuc-booting')
  if (!anime) {
    setIrisRadius(root, '165%')
    finishBoot()
    settleNoIrisShell(root)
    markShellScrollReady(root)
    return () => {
      clearShellScrollReady(root)
      releaseBootClasses()
    }
  }

  if (options.mode === 'thankYou') {
    await runThankYouMotion(root, cleanups, finishBoot, options, anime)
  } else {
    await runMarketingMotion(root, cleanups, finishBoot, options, anime)
  }

  return () => {
    for (const fn of cleanups.reverse()) fn()
    clearShellScrollReady(root)
    releaseBootClasses()
  }
}
