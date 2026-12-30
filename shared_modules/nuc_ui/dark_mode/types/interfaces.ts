import type { Ref } from 'vue'

export interface UseDarkModeInterface {
  isDark: Readonly<Ref<boolean>>
  toggleDarkMode: () => void
}
