<template>
  <div class="crm-knowledge">
    <AdminPanel title="Folders">
      <ul class="crm-knowledge-folders">
        <li>
          <button
            type="button"
            :class="{ 'is-active': !folderId }"
            @click="folderId = ''"
          >
            All articles <span class="admin-muted">{{ base.articles.length }}</span>
          </button>
        </li>
        <li v-for="folder in base.folders" :key="folder.id">
          <button
            type="button"
            :class="{ 'is-active': folderId === folder.id }"
            @click="folderId = folder.id"
          >
            {{ folder.name }}
            <span class="admin-muted">{{ folderCount(folder.id) }}</span>
          </button>
        </li>
      </ul>
      <form v-if="canEdit" class="crm-knowledge-add" @submit.prevent="addFolder">
        <FieldText v-model="newFolder" placeholder="New folder" dense />
        <nui-button type="submit" variant="outlined" label="Add" />
      </form>
      <div v-if="canEdit && activeFolder" class="admin-actions">
        <nui-button
          type="button"
          variant="outlined"
          label="Rename"
          @click="renameFolder"
        />
        <nui-button
          type="button"
          variant="outlined"
          label="Delete folder"
          @click="deleteFolder"
        />
      </div>
    </AdminPanel>

    <AdminPanel :title="activeFolder?.name ?? 'All articles'">
      <template #actions>
        <nui-button
          v-if="canEdit"
          type="button"
          variant="outlined"
          label="New article"
          :disabled.prop="!base.folders.length"
          @click="addArticle"
        />
      </template>
      <FieldText
        v-model="query"
        placeholder="Search title, tags or content…"
        dense
      />
      <ul class="crm-list crm-knowledge-articles">
        <li
          v-for="article in articles"
          :key="article.id"
          :class="{ 'is-active': article.id === articleId }"
        >
          <button type="button" @click="articleId = article.id">
            <strong>{{ article.title }}</strong>
            <span class="admin-muted">{{ article.tags || 'No tags' }}</span>
          </button>
        </li>
      </ul>
      <AdminEmpty v-if="!articles.length" title="No articles" />
    </AdminPanel>

    <AdminPanel v-if="article" title="Article">
      <form class="admin-form" novalidate @submit.prevent="save">
        <FieldText v-model="article.title" label="Title" :disabled="!canEdit" />
        <FieldSelect
          v-model="article.folderId"
          label="Folder"
          :options="folderOptions"
        />
        <FieldText
          v-model="article.tags"
          label="Tags"
          description="Comma-separated, used by search and the knowledge API."
          :disabled="!canEdit"
        />
        <FieldTextarea
          v-model="article.content"
          label="Content (Markdown)"
          :rows="18"
        />
      </form>
      <div v-if="canEdit" class="admin-actions">
        <nui-button
          type="button"
          variant="outlined"
          label="Delete article"
          @click="deleteArticle"
        />
      </div>
    </AdminPanel>

    <div v-if="canEdit" class="crm-knowledge-save admin-actions">
      <span v-if="dirty" class="admin-muted">Unsaved changes</span>
      <nui-button
        type="button"
        variant="filled"
        :label="saving ? 'Saving…' : 'Save knowledge'"
        :disabled.prop="saving || !dirty"
        @click="save"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type {
  CrmSettingsKnowledgeEmit,
  CrmSettingsKnowledgeProps,
} from './types'
import { useCrmSettingsKnowledge } from './use_crm_settings_knowledge'

const props = defineProps<CrmSettingsKnowledgeProps>()

const emit = defineEmits<CrmSettingsKnowledgeEmit>()

const {
  base,
  folderId,
  articleId,
  query,
  newFolder,
  saving,
  dirty,
  activeFolder,
  articles,
  article,
  folderOptions,
  folderCount,
  addFolder,
  renameFolder,
  deleteFolder,
  addArticle,
  deleteArticle,
  save,
} = useCrmSettingsKnowledge(props, emit)
</script>

<style lang="scss" src="./_index.scss" />
