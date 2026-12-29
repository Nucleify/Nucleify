import type { App } from 'vue'

import { registerDefaultCmsPack } from './register_default_cms_pack'

/** Vue plugin — ensures the default CMS pack is registered. */
export function registerNucCms(app: App): void {
  void app
  registerDefaultCmsPack()
}
