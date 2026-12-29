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
import { useCrmSettingsIntegrations } from './use_crm_settings_integrations'

const { integrations, error, origin, curl, copy } =
  useCrmSettingsIntegrations()
</script>
