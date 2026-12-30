import { useRoute } from '#imports'
import { localStorageGetItem } from '@shared_modules'
import { computed, onMounted, ref } from 'vue'
import type { Ctx, RailEmit, RailProps } from '../types'
import { iconSvg as iconSvgUtil } from './icon_svg'
import { isActive as isActiveUtil } from './is_active'
import { toggleGroup as toggleGroupUtil } from './toggle_group'

export function useRail(props: RailProps, emit: RailEmit) {
  const route = useRoute()

  const dashboardTo = computed(() => `/${props.lang}`)

  const groupCollapsed = ref<Record<string, boolean>>({})

  const ctx: Ctx = {
    props,
    emit,
    route,
    dashboardTo,
    groupCollapsed,
    iconSvg,
    toggleGroup,
    isActive,
  }

  function iconSvg(label: string) {
    return iconSvgUtil(ctx, label)
  }

  function toggleGroup(label: string) {
    return toggleGroupUtil(ctx, label)
  }

  function isActive(to: string, exact = false) {
    return isActiveUtil(ctx, to, exact)
  }

  onMounted(() => {
    try {
      groupCollapsed.value = JSON.parse(
        localStorageGetItem('admin-rail-groups') || '{}'
      ) as Record<string, boolean>
    } catch {
      groupCollapsed.value = {}
    }
  })

  return { dashboardTo, groupCollapsed, iconSvg, toggleGroup, isActive }
}
