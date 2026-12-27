<template>
  <div class="admin-document-header">
    <div>
      <nav v-if="crumbs.length" class="admin-breadcrumbs" aria-label="Breadcrumb">
        <template v-for="(crumb, i) in crumbs" :key="crumb.to || crumb.label">
          <NuxtLink v-if="crumb.to" :to="crumb.to">{{ crumb.label }}</NuxtLink>
          <span v-else>{{ crumb.label }}</span>
          <span v-if="i < crumbs.length - 1" class="admin-muted"> / </span>
        </template>
      </nav>
      <div class="admin-document-header-title-row">
        <h1 class="admin-document-header-title">{{ title }}</h1>
        <AdminStatusPill v-if="status" :status="status" />
        <span v-if="dirty" class="admin-dirty-dot" title="Unsaved changes" />
      </div>
      <p v-if="meta" class="admin-document-header-meta">{{ meta }}</p>
    </div>
    <AdminActionBar
      :primary="primaryActions"
      :secondary="secondaryActions"
      :more="moreActions"
      :meta="savedMeta"
    >
      <slot />
    </AdminActionBar>
  </div>
</template>

<script setup lang="ts">
import { DOCUMENT_HEADER_DEFAULTS } from './constants'
import type { DocumentHeaderEmit, DocumentHeaderProps } from './types'
import { useDocumentHeader } from './use_document_header'

const props = withDefaults(
  defineProps<DocumentHeaderProps>(),
  DOCUMENT_HEADER_DEFAULTS
)

const emit = defineEmits<DocumentHeaderEmit>()

const { savedMeta, secondaryActions, primaryActions, moreActions } =
  useDocumentHeader(props, emit)
</script>

<style lang="scss" src="./_index.scss" />
