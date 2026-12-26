<template>
  <div class="admin-schema-form">
    <template v-for="field in visibleFields" :key="fieldKey(field)">
      <FieldGroup
        v-if="field.type === 'group' && 'name' in field"
        :label="field.label || field.name"
        :description="field.admin?.description"
      >
        <SchemaFormRenderer
          :fields="field.fields"
          :model-value="groupValue(field.name)"
          position="all"
          @update:model-value="setGroup(field.name, $event)"
        />
      </FieldGroup>

      <div v-else-if="field.type === 'row'" class="admin-schema-row">
        <SchemaFormRenderer
          :fields="field.fields"
          :model-value="modelValue"
          position="all"
          @update:model-value="emit('update:modelValue', $event)"
        />
      </div>

      <div v-else-if="field.type === 'tabs'" class="admin-schema-tabs">
        <div class="admin-actions" style="margin-bottom: 0.75rem">
          <nui-button
            v-for="(tab, i) in field.tabs"
            :key="tab.label"
            type="button"
            :variant="activeTab === i ? 'filled' : 'outlined'"
            :label="tab.label"
            @click="activeTab = i"
          />
        </div>
        <SchemaFormRenderer
          v-if="field.tabs[activeTab]"
          :fields="field.tabs[activeTab].fields"
          :model-value="modelValue"
          position="all"
          @update:model-value="emit('update:modelValue', $event)"
        />
      </div>

      <LayoutEditor
        v-else-if="field.type === 'blocks' && 'name' in field"
        :label="field.label || field.name"
        :description="field.admin?.description"
        :model-value="blocksValue(field.name)"
        :allowed-types="field.blocks?.length ? field.blocks : widgetTypes"
        @update:model-value="setField(field.name, $event)"
      />

      <FieldArray
        v-else-if="field.type === 'array' && 'name' in field"
        :label="field.label || field.name"
        :description="field.admin?.description"
        :fields="field.fields"
        :model-value="arrayValue(field.name)"
        @update:model-value="setField(field.name, $event)"
      />

      <FieldText
        v-else-if="(field.type === 'text' || field.type === 'email' || field.type === 'date') && 'name' in field"
        :label="field.label || field.name"
        :description="field.admin?.description"
        :type="field.type === 'email' ? 'email' : 'text'"
        :placeholder="fieldPlaceholders?.[field.name] || ''"
        :model-value="stringValue(field.name)"
        :disabled="Boolean(field.admin?.readOnly)"
        @update:model-value="setField(field.name, $event)"
      />

      <FieldTextarea
        v-else-if="field.type === 'textarea' && 'name' in field"
        :label="field.label || field.name"
        :description="field.admin?.description"
        :model-value="stringValue(field.name)"
        @update:model-value="setField(field.name, $event)"
      />

      <FieldSelect
        v-else-if="field.type === 'select' && 'name' in field"
        :label="field.label || field.name"
        :description="field.admin?.description"
        :model-value="stringValue(field.name)"
        :options="field.options ?? []"
        @update:model-value="setField(field.name, $event)"
      />

      <FieldCheckbox
        v-else-if="field.type === 'checkbox' && 'name' in field"
        :label="field.label || field.name"
        :checked="checkboxValue(field)"
        @update:checked="setField(field.name, $event)"
      />

      <FieldNumber
        v-else-if="field.type === 'number' && 'name' in field"
        :label="field.label || field.name"
        :description="field.admin?.description"
        :model-value="numberValue(field.name)"
        :disabled="Boolean(field.admin?.readOnly)"
        @update:model-value="setField(field.name, $event)"
      />

      <FieldJson
        v-else-if="field.type === 'json' && 'name' in field"
        :label="field.label || field.name"
        :description="field.admin?.description"
        :model-value="modelValue[field.name]"
        @update:model-value="setField(field.name, $event)"
      />

      <FieldMediaRef
        v-else-if="
          (field.type === 'upload' ||
            (field.type === 'relationship' && field.relationTo === 'media')) &&
          'name' in field
        "
        :label="field.label || field.name"
        :description="field.admin?.description"
        :model-value="stringValue(field.name)"
        @update:model-value="setField(field.name, $event)"
      />

      <FieldMenuSlug
        v-else-if="
          field.type === 'relationship' &&
          field.relationTo === 'menus' &&
          'name' in field
        "
        :label="field.label || field.name"
        :description="field.admin?.description"
        :model-value="stringValue(field.name)"
        :locale="stringValue('locale') || 'en'"
        @update:model-value="setField(field.name, $event)"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { matchesCondition as matchesConditionUtil, fieldKey as fieldKeyUtil, stringValue as stringValueUtil, numberValue as numberValueUtil, checkboxValue as checkboxValueUtil, groupValue as groupValueUtil, blocksValue as blocksValueUtil, arrayValue as arrayValueUtil, setField as setFieldUtil, setGroup as setGroupUtil } from './utils'
import type { FieldConfig } from '@shared_modules'

import { listWidgets } from '@shared_modules'

import { FIELD_PLACEHOLDERS_KEY } from '../field_placeholders'

const props = withDefaults(
  defineProps<{
    fields: FieldConfig[]
    modelValue: Record<string, unknown>
    position?: 'main' | 'sidebar' | 'all'
  }>(),
  {
    position: 'all',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: Record<string, unknown>]
}>()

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

const ctx: Record<string, any> = {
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
</script>

<style lang="scss">
@use './index';
</style>
