<template>
  <div class="crm-grid">
    <AdminPanel title="Services">
      <AdminSkeleton v-if="!integrations && !error" height="8rem" />
      <p v-else-if="error" class="admin-form-error">{{ error }}</p>
      <dl v-else-if="integrations" class="crm-kv">
        <dt>Database</dt>
        <dd>
          <AdminStatusPill
            :status="integrations.supabase ? 'active' : 'error'"
            :label="integrations.supabase ? 'Connected' : 'Unavailable'"
          />
        </dd>
        <dt>Email (Resend)</dt>
        <dd>
          <AdminStatusPill
            :status="integrations.resend ? 'active' : 'warn'"
            :label="integrations.resend ? 'Configured' : 'Not configured'"
          />
        </dd>
        <dt>Sender</dt>
        <dd>{{ integrations.resendFrom || '—' }}</dd>
        <dt>Reply-to</dt>
        <dd>{{ integrations.resendReplyTo || '—' }}</dd>
        <dt>Knowledge API</dt>
        <dd>
          <AdminStatusPill
            :status="integrations.knowledgeApiToken ? 'active' : 'warn'"
            :label="
              integrations.knowledgeApiToken ? 'Token set' : 'Token missing'
            "
          />
        </dd>
      </dl>
      <p class="admin-muted">
        Email uses <code>AUTH_EMAIL_RESEND_KEY</code> and
        <code>AUTH_EMAIL_FROM</code>; replies go to
        <code>CONTACT_FORM_EMAIL</code>.
      </p>
    </AdminPanel>
    <AdminPanel title="Knowledge API">
      <p class="admin-muted">
        Read-only access to reply knowledge for assistants and scripts. Set
        <code>NUXT_KNOWLEDGE_API_TOKEN</code> and send it as a bearer token.
        Optional query: <code>folder</code>, <code>q</code>,
        <code>format=markdown</code>.
      </p>
      <pre class="crm-pre">{{ curl }}</pre>
      <div class="admin-actions">
        <nui-button
          type="button"
          variant="outlined"
          label="Copy command"
          @click="copy"
        />
      </div>
    </AdminPanel>
  </div>
</template>

<script setup lang="ts">
import { adminApiGet, useAdminToast } from '@admin'
import type { NucCrmIntegrationsInterface } from 'nuc_crm'

const toast = useAdminToast()
const integrations = ref<NucCrmIntegrationsInterface | null>(null)
const error = ref('')
const origin = ref('https://your-site')

const curl = computed(
  () =>
    `curl -H "Authorization: Bearer $NUXT_KNOWLEDGE_API_TOKEN" \\\n  "${origin.value}/api/crm-knowledge?format=markdown"`
)

async function copy() {
  try {
    await navigator.clipboard.writeText(curl.value)
    toast.success('Copied.')
  } catch (e) {
    toast.error(e, "Couldn't copy.")
  }
}

onMounted(async () => {
  origin.value = window.location.origin
  try {
    integrations.value = await adminApiGet<NucCrmIntegrationsInterface>(
      '/api/admin/crm/integrations'
    )
  } catch (e) {
    error.value =
      e instanceof Error ? e.message : 'Failed to load integrations'
  }
})
</script>
