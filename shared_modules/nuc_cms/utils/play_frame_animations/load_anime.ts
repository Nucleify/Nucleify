import type { AnimeApi } from './types'

export async function loadAnime(
  cleanups: Array<() => void>
): Promise<AnimeApi | null> {
  try {
    const mod = await import('animejs')
    return {
      animate: mod.animate,
      createTimeline: mod.createTimeline,
      stagger: mod.stagger,
    }
  } catch {
    return null
  }
}
