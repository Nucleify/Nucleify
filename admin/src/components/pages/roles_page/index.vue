<template>
  <div>
    <AdminPageHeader
      title="Roles"
      description="Select a role, then edit its permission matrix."
      :primary="primary"
      :more="more"
    />

    <p v-if="error" class="admin-form-error">{{ error }}</p>
    <AdminRolesSkeleton v-if="loading" />

    <div v-else-if="roles.length" class="roles-layout">
      <aside class="admin-panel admin-panel--flush roles-nav" aria-label="Roles">
        <button
          v-for="role in roles"
          :key="role.id"
          type="button"
          class="roles-nav-item"
          :class="{
            'is-active': role.id === selectedId,
            'is-dirty': isDirty(role.id),
          }"
          @click="selectRole(role.id)"
        >
          <span class="roles-nav-name">
            {{ role.name }}
            <span
              v-if="isDirty(role.id)"
              class="admin-badge admin-badge--warn"
            >
              Unsaved
            </span>
          </span>
          <span class="admin-muted roles-nav-slug">{{ role.slug }}</span>
        </button>
      </aside>

      <section v-if="selected" class="roles-detail">
        <div class="admin-panel">
          <div class="roles-meta">
            <FieldText
              label="Identifier"
              :model-value="selected.slug"
              disabled
              dense
            />
            <FieldText
              label="Label"
              :model-value="selected.name"
              disabled
              dense
            />
            <FieldText
              label="Description"
              :model-value="selected.description || '—'"
              disabled
              dense
            />
          </div>
          <p v-if="isLocked(selected)" class="admin-muted roles-lock-note">
            Owner always has full access. Its matrix cannot be changed.
          </p>
        </div>

        <div class="admin-panel admin-panel--flush roles-matrix-wrap">
          <table class="admin-table roles-matrix">
            <thead>
              <tr>
                <th class="roles-matrix-resource">
                  <div class="roles-matrix-resource-head">
                    <nui-checkbox
                      :key="`all-${selected.id}-${allState.key}`"
                      size="small"
                      :checked.prop="allState.checked"
                      :indeterminate.prop="allState.indeterminate"
                      :disabled.prop="matrixDisabled"
                      aria-label="Select all permissions"
                      @change="onToggleSlugs(allSlugs, $event)"
                    />
                    <span>Resource</span>
                  </div>
                </th>
                <th
                  v-for="action in actionColumns"
                  :key="action"
                  class="roles-matrix-action"
                >
                  <div class="roles-matrix-action-head">
                    <nui-checkbox
                      :key="`col-${selected.id}-${action}-${columnState(action).key}`"
                      size="small"
                      :checked.prop="columnState(action).checked"
                      :indeterminate.prop="columnState(action).indeterminate"
                      :disabled.prop="
                        matrixDisabled || !columnSlugs(action).length
                      "
                      :aria-label="`Select all ${action}`"
                      @change="onToggleSlugs(columnSlugs(action), $event)"
                    />
                    <span>{{ action }}</span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in matrixRows" :key="row.resource">
                <td class="roles-matrix-resource">
                  <div class="roles-matrix-resource-head">
                    <nui-checkbox
                      :key="`row-${selected.id}-${row.resource}-${rowState(row).key}`"
                      size="small"
                      :checked.prop="rowState(row).checked"
                      :indeterminate.prop="rowState(row).indeterminate"
                      :disabled.prop="
                        matrixDisabled || !rowSlugs(row).length
                      "
                      :aria-label="`Select all ${row.label}`"
                      @change="onToggleSlugs(rowSlugs(row), $event)"
                    />
                    <div>
                      <div class="roles-matrix-resource-label">
                        {{ row.label }}
                      </div>
                      <div class="admin-muted roles-matrix-slug">
                        {{ row.resource }}
                      </div>
                    </div>
                  </div>
                </td>
                <td
                  v-for="action in actionColumns"
                  :key="`${row.resource}.${action}`"
                  class="roles-matrix-cell admin-table-check"
                >
                  <nui-checkbox
                    :key="`${selected.id}-${cellSlug(row, action)}-${hasPerm(selected.id, cellSlug(row, action))}`"
                    size="small"
                    :checked.prop="hasPerm(selected.id, cellSlug(row, action))"
                    :disabled.prop="matrixDisabled"
                    :aria-label="`${selected.name}: ${cellSlug(row, action)}`"
                    @change="
                      onToggle(selected.id, cellSlug(row, action), $event)
                    "
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="admin-actions roles-detail-footer">
          <nui-button
            variant="filled"
            :label="saving ? 'Saving…' : 'Save'"
            :disabled.prop="
              saving || isLocked(selected) || !isDirty(selected.id)
            "
            @click="saveSelected"
          />
          <nui-button
            v-if="isDirty(selected.id) && !isLocked(selected)"
            variant="outline"
            label="Discard"
            :disabled.prop="saving"
            @click="resetRole(selected.id)"
          />
          <span class="admin-muted roles-detail-count">
            {{ draftCount(selected.id) }} / {{ allSlugs.length }} permissions
          </span>
        </div>
      </section>
    </div>

    <AdminEmpty
      v-else-if="!loading"
      title="No roles found."
      description="Apply migrations + seeders."
    />
  </div>
</template>

<script setup lang="ts">
import { useRolesPage } from './use_roles_page'

const {
  roles,
  permissions,
  selectedId,
  loading,
  saving,
  error,
  selected,
  matrixDisabled,
  actionColumns,
  matrixRows,
  allSlugs,
  allState,
  primary,
  more,
  isDirty,
  isLocked,
  hasPerm,
  draftCount,
  cellSlug,
  rowSlugs,
  columnSlugs,
  rowState,
  columnState,
  selectRole,
  onToggle,
  onToggleSlugs,
  resetRole,
  saveSelected,
} = useRolesPage()
</script>

<style lang="scss" scoped src="./_index.scss" />
