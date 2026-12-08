import { ref } from 'vue'

import { persistItemColorShades } from './persist_item_color_shades'

import { useColors } from '../../../utils/use_colors'

export function useColorPicker(item: string) {
  const { colors } = useColors()
  const itemColor = ref(colors[item]?.primary)

  async function setColorValues(): Promise<void> {
    const value = itemColor.value
    if (!value) return
    await persistItemColorShades(item, value)
  }

  return {
    itemColor,
    setColorValues,
  }
}
