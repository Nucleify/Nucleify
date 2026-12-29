import { ref, watch } from 'vue'
import type { DashboardWidgetId } from '../../../../utils/dashboard_layout'
import { DASHBOARD_EDIT_PRESETS } from '../constants'
import type {
  Ctx,
  DashboardEditBarEmit,
  DashboardEditBarProps,
} from '../types'
import { onAdd as onAddUtil } from './on_add'
import { titleFor as titleForUtil } from './title_for'

export function useDashboardEditBar(
  props: DashboardEditBarProps,
  emit: DashboardEditBarEmit
) {
  const addOpen = ref(false)
  const presets = DASHBOARD_EDIT_PRESETS

  const ctx: Ctx = {
    props,
    emit,
    addOpen,
    presets,
    titleFor,
    onAdd,
  }

  function titleFor(id: DashboardWidgetId) {
    return titleForUtil(ctx, id)
  }

  function onAdd(id: DashboardWidgetId) {
    return onAddUtil(ctx, id)
  }

  watch(
    () => props.hidden.length,
    (n) => {
      if (!n) addOpen.value = false
    }
  )

  return { addOpen, presets, titleFor, onAdd }
}
