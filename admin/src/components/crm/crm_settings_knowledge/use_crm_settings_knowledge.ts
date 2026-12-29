import {
  filterKnowledgeArticles,
  type NucCrmKnowledgeBaseInterface,
} from 'nuc_crm'
import { computed, ref, watch } from 'vue'
import type {
  CrmSettingsKnowledgeEmit,
  CrmSettingsKnowledgeProps,
} from './types'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function useCrmSettingsKnowledge(
  props: CrmSettingsKnowledgeProps,
  emit: CrmSettingsKnowledgeEmit
) {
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
      flashToast('Move or delete the articles in this folder first.', 'error')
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
      const saved = resolveApiHandleData<NucCrmKnowledgeBaseInterface>(await apiRequest<NucCrmKnowledgeBaseInterface>(
        '/api/admin/crm/knowledge',
        'PUT',
        { base: base.value }
      ))
      if (saved) emit('saved', saved)
      flashToast('Knowledge saved.', 'success')
    } catch (e) {
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't save knowledge."), 'error')
    } finally {
      saving.value = false
    }
  }

  return {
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
  }
}
