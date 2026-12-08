import { applyColorsWithSystemAndUser } from '../../../utils/apply_colors_with_system_and_user'
import { createColorShades } from '../../../utils/create_color_shades'
import { setColorWithUserSuffix } from '../../../utils/set_color_with_user_suffix'
import { updateUserColorInDatabase } from '../../../utils/update_user_colors_in_database'

const shadeMap: Record<string, string> = {
  '': 'c',
  dark: 'd',
  hover: 'hv',
  focus: 'f',
  highlight: 'h',
  secondary: 'sc',
  selected: 'sl',
}

export async function persistItemColorShades(
  item: string,
  colorValue: string
): Promise<void> {
  const shades = createColorShades(colorValue)

  await Promise.all(
    Object.entries(shades).map(async ([shade, value]) => {
      const suffix = shadeMap[shade] ?? shade
      const key = `${item}-${suffix}`
      setColorWithUserSuffix(key, value)
      await updateUserColorInDatabase(`${key}-u`, value)
    })
  )

  applyColorsWithSystemAndUser()
}
