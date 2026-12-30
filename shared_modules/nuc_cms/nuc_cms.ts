import type { App } from 'vue'

import { registerDefaultCmsPack } from './cms/register_default_cms_pack'

export function registerNucCms(app: App): void {
  void app
  registerDefaultCmsPack()
}
