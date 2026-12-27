import { type Component, defineAsyncComponent } from 'vue'

export function lazySection(
  loader: () => Promise<{ default: Component }>
): Component {
  return defineAsyncComponent(loader)
}
