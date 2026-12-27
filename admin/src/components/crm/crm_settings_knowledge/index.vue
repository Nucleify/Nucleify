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
import { adminApiSend, useAdminToast } from '@admin'
import {
  filterKnowledgeArticles,
  type NucCrmKnowledgeBaseInterface,
} from 'nuc_crm'

const props = defineProps<{
  knowledge: NucCrmKnowledgeBaseInterface
  canEdit: boolean
}>()

const emit = defineEmits<{
  saved: [knowledge: NucCrmKnowledgeBaseInterface]
}>()

const toast = useAdminToast()
const base = ref<NucCrmKnowledgeBaseInterface>(clone(props.knowledge))
const snapshot = ref(JSON.stringify(props.knowledge))
const folderId = ref('')
const articleId = ref('')
const query = ref('')
const newFolder = ref('')
const saving = ref(false)

watch(
  () => props.knowledge,
  (next) => {
    base.value = clone(next)
    snapshot.value = JSON.stringify(next)
  }
)

const dirty = computed(() => JSON.stringify(base.value) !== snapshot.value)
const activeFolder = computed(
  () => base.value.folders.find((f) => f.id === folderId.value) ?? null
)
const articles = computed(() =>
  filterKnowledgeArticles(base.value, {
    folderId: folderId.value || undefined,
    query: query.value,
  })
)
const article = computed(
  () => base.value.articles.find((a) => a.id === articleId.value) ?? null
)
const folderOptions = computed(() =>
  base.value.folders.map((f) => ({ label: f.name, value: f.id }))
)

watch(
  () => article.value && JSON.stringify(article.value),
  (now, before) => {
    if (article.value && before && now !== before) {
      article.value.updatedAt = new Date().toISOString()
    }
  }
)

function clone(value: NucCrmKnowledgeBaseInterface) {
  return JSON.parse(JSON.stringify(value)) as NucCrmKnowledgeBaseInterface
}

function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

function folderCount(id: string) {
  return base.value.articles.filter((a) => a.folderId === id).length
}

function addFolder() {
  const name = newFolder.value.trim()
  if (!name) return
  const id = newId('folder')
  base.value.folders.push({ id, name })
  newFolder.value = ''
  folderId.value = id
}

function renameFolder() {
  const folder = activeFolder.value
  if (!folder) return
  const name = window.prompt('Folder name', folder.name)?.trim()
  if (name) folder.name = name
}

function deleteFolder() {
  const folder = activeFolder.value
  if (!folder) return
  if (folderCount(folder.id) > 0) {
    toast.error('Move or delete the articles in this folder first.')
    return
  }
  base.value.folders = base.value.folders.filter((f) => f.id !== folder.id)
  folderId.value = ''
}

function addArticle() {
  const folder = activeFolder.value ?? base.value.folders[0]
  if (!folder) return
  const id = newId('article')
  base.value.articles.unshift({
    id,
    folderId: folder.id,
    title: 'New article',
    tags: '',
    content: '',
    updatedAt: new Date().toISOString(),
  })
  articleId.value = id
}

function deleteArticle() {
  if (!article.value) return
  if (!window.confirm(`Delete “${article.value.title}”?`)) return
  base.value.articles = base.value.articles.filter(
    (a) => a.id !== articleId.value
  )
  articleId.value = ''
}

async function save() {
  if (saving.value) return
  saving.value = true
  try {
    const saved = await adminApiSend<NucCrmKnowledgeBaseInterface>(
      '/api/admin/crm/knowledge',
      'PUT',
      { base: base.value }
    )
    if (saved) emit('saved', saved)
    toast.success('Knowledge saved.')
  } catch (e) {
    toast.error(e, "Couldn't save knowledge.")
  } finally {
    saving.value = false
  }
}
</script>

<style lang="scss">
@use './index';
</style>
