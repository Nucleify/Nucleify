import type { CRM_SETTINGS_TABS } from './constants'

export type CrmSettingsTab = (typeof CRM_SETTINGS_TABS)[number]['value']
