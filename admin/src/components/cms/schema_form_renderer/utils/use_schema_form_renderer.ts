import type { FieldConfig } from '@shared_modules'
import { listWidgets } from '@shared_modules'
import { computed, inject, ref } from 'vue'
import { FIELD_PLACEHOLDERS_KEY } from '../../field_placeholders'
import type {
  Ctx,
  SchemaFormRendererEmit,
  SchemaFormRendererProps,
} from '../types'
import { arrayValue as arrayValueUtil } from './array_value'
import { blocksValue as blocksValueUtil } from './blocks_value'
import { checkboxValue as checkboxValueUtil } from './checkbox_value'
import { fieldKey as fieldKeyUtil } from './field_key'
import { groupValue as groupValueUtil } from './group_value'
import { matchesCondition as matchesConditionUtil } from './matches_condition'
import { numberValue as numberValueUtil } from './number_value'
import { setField as setFieldUtil } from './set_field'
import { setGroup as setGroupUtil } from './set_group'
import { stringValue as stringValueUtil } from './string_value'

export function useSchemaFormRenderer(
  props: SchemaFormRendererProps,
  emit: SchemaFormRendererEmit
) {
  const activeTab = ref(0)

  const fieldPlaceholders = inject(FIELD_PLACEHOLDERS_KEY, null)

  const widgetTypes = listWidgets().map((w) => w.type)

  const visibleFields = computed(() =>
    props.fields.filter((field) => {
      if (field.admin?.disabled || field.admin?.hidden) return false
      if (!matchesCondition(field)) return false
      if (props.position === 'all') return true
      const pos = field.admin?.position ?? 'main'
      if (field.type === 'tabs' || field.type === 'row') {
        return props.position === 'main'
      }
      return pos === props.position
    })
  )

  const ctx: Ctx = {
    props,
    emit,
    activeTab,
    fieldPlaceholders,
    widgetTypes,
    visibleFields,
    matchesCondition,
    fieldKey,
    stringValue,
    numberValue,
    checkboxValue,
    groupValue,
    blocksValue,
    arrayValue,
    setField,
    setGroup,
  }

  function matchesCondition(field: FieldConfig) {
    return matchesConditionUtil(ctx, field)
  }

  function fieldKey(field: FieldConfig) {
    return fieldKeyUtil(ctx, field)
  }

  function stringValue(name: string) {
    return stringValueUtil(ctx, name)
  }

  function numberValue(name: string) {
    return numberValueUtil(ctx, name)
  }

  function checkboxValue(field: FieldConfig) {
    return checkboxValueUtil(ctx, field)
  }

  function groupValue(name: string) {
    return groupValueUtil(ctx, name)
  }

  function blocksValue(name: string) {
    return blocksValueUtil(ctx, name)
  }

  function arrayValue(name: string) {
    return arrayValueUtil(ctx, name)
  }

  function setField(name: string, value: unknown) {
    return setFieldUtil(ctx, name, value)
  }

  function setGroup(name: string, value: Record<string, unknown>) {
    return setGroupUtil(ctx, name, value)
  }

  return {
    activeTab,
    fieldPlaceholders,
    widgetTypes,
    visibleFields,
    fieldKey,
    stringValue,
    numberValue,
    checkboxValue,
    groupValue,
    blocksValue,
    arrayValue,
    setField,
    setGroup,
  }
}
