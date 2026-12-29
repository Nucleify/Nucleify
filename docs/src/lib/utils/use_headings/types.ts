import type { ref } from 'vue'

export interface UseHeadingsInterface {
  activeHeadingId: ReturnType<typeof ref<string>>
  scrollToHeading: (id: string) => void
  setupScrollTriggers: (contentRef: HTMLElement | null) => void
  cleanupScrollTriggers: () => void
}
