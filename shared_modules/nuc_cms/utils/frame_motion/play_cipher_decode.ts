import { CIPHER_GLYPHS } from './constants'
import { track } from './track'
import type { CipherDecodeOptions } from './types'

export function playCipherDecode(options: CipherDecodeOptions): void {
  const {
    target,
    text,
    cleanups,
    animate,
    glyphClass = 'nuc-hero-glyph',
    durationBase = 780,
    durationStep = 60,
    delayBase = 160,
    delayStep = 48,
    settleMs = 1600,
    deferStartMs = null,
  } = options

  const startCipher = () => {
    // Target children are Vue-owned; glyphs go in a removable layer so later
    // reactive updates (live preview) still land in the visible DOM.
    const layer = document.createElement('span')
    layer.className = 'nuc-cipher-layer'
    layer.setAttribute('aria-hidden', 'true')
    target.classList.add('is-decoding')
    target.setAttribute('aria-label', text)
    target.appendChild(layer)

    let lockedCount = 0
    let settled = false
    const settle = () => {
      if (settled) return
      settled = true
      layer.remove()
      target.classList.remove('is-decoding')
    }

    const lockGlyph = (slot: HTMLSpanElement, char: string) => {
      if (slot.classList.contains('is-locked')) return
      slot.textContent = char === ' ' ? '\u00a0' : char
      slot.classList.add('is-locked')
      lockedCount += 1
      if (lockedCount >= text.length) settle()
    }

    text.split('').forEach((char, index) => {
      const slot = document.createElement('span')
      slot.className = glyphClass
      slot.textContent =
        CIPHER_GLYPHS[Math.floor(Math.random() * CIPHER_GLYPHS.length)] || '·'
      layer.appendChild(slot)

      const state = { p: 0 }
      track(
        cleanups,
        animate(state, {
          p: 1,
          duration: durationBase + index * durationStep,
          delay: delayBase + index * delayStep,
          ease: 'outExpo',
          onUpdate: () => {
            if (state.p > 0.86) {
              lockGlyph(slot, char)
              return
            }
            if (slot.classList.contains('is-locked')) return
            slot.textContent =
              CIPHER_GLYPHS[Math.floor(Math.random() * CIPHER_GLYPHS.length)] ||
              '·'
          },
          onComplete: () => lockGlyph(slot, char),
        })
      )
    })

    const settleTimer = window.setTimeout(settle, settleMs)
    cleanups.push(() => {
      window.clearTimeout(settleTimer)
      settle()
    })
  }

  if (deferStartMs == null) {
    startCipher()
    return
  }

  const cipherRaf = requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const cipherDelay = window.setTimeout(startCipher, deferStartMs)
      cleanups.push(() => window.clearTimeout(cipherDelay))
    })
  })
  cleanups.push(() => cancelAnimationFrame(cipherRaf))
}
