import type { AnimeApi } from './types'

export async function loadAnime(): Promise<AnimeApi | null> {
  try {
    const mod = await import('animejs')
    return { animate: mod.animate, stagger: mod.stagger }
  } catch {
    return null
  }
}
