import { computed } from 'vue'

export function useSkeleton(props: { width?: string; height?: string }) {
  const style = computed(() => {
    const out: Record<string, string> = {}
    // Explicit size must beat variant min-width/min-height (e.g. icon → 36px).
    if (props.width) {
      out.width = props.width
      out.minWidth = props.width
      out.maxWidth = props.width
    }
    if (props.height) {
      out.height = props.height
      out.minHeight = props.height
      out.maxHeight = props.height
    }
    return out
  })

  return { style }
}
