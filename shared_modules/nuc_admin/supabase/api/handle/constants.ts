import type { ApiAuthRoute } from 'nuc_api'

import {
  handleAdminMe,
  handleAdminPermissionsList,
  handleAdminRolePermissionsPut,
  handleAdminRolesList,
} from '../admin_handlers'
import { handleAdminMePatch } from '../admin_settings_handlers'
import {
  handleAdminUserCreate,
  handleAdminUserGet,
  handleAdminUserPatch,
  handleAdminUsersList,
} from '../admin_user_handlers'

export const adminRoutes: ApiAuthRoute[] = [
  handleAdminMePatch,
  handleAdminMe,
  handleAdminRolePermissionsPut,
  handleAdminPermissionsList,
  handleAdminRolesList,
  handleAdminUserCreate,
  handleAdminUserGet,
  handleAdminUserPatch,
  handleAdminUsersList,
]
