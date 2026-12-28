import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { injectFontPreloadsFromOutput } from "./hooks";

const root = resolve(fileURLToPath(import.meta.url), "../../..");

/** Lit/`nucleify-ui` must not run in Workers; stub DOM globals if anything leaks in. */
const workerDomShim = `
(() => {
  const g = globalThis;
  if (typeof g.EventTarget === 'undefined') {
    g.EventTarget = class EventTarget {
      addEventListener() {}
      removeEventListener() {}
      dispatchEvent() { return true; }
    };
  }
  if (typeof g.HTMLElement === 'undefined') {
    g.HTMLElement = class HTMLElement extends g.EventTarget {};
  }
  if (typeof g.customElements === 'undefined') {
    const registry = new Map();
    g.customElements = {
      define(name, ctor) { registry.set(name, ctor); },
      get(name) { return registry.get(name); },
      whenDefined(name) { return Promise.resolve(registry.get(name)); },
      upgrade() {},
    };
  }
})();
`;

function isPrerenderEnabled(): boolean {
	if (process.env.CI === "true") return false;
	if (process.env.PRERENDER === "false") return false;
	return true;
}

export const nitroConfig = {
	ssr: process.env.SSR === "true",
	nitro: {
		preset: process.env.NITRO_PRESET || "cloudflare",
		esbuild: {
			options: {
				banner: workerDomShim,
			},
		},
		alias: {
			"@web": resolve(root, "src/index.server.ts"),
			"@admin": resolve(root, "../admin/src/index.server.ts"),
			"@shared_modules": resolve(root, "../shared_modules/index.ts"),
			nucleify: resolve(root, "../shared_modules/index.ts"),
			modules: resolve(root, "../shared_modules"),
			nuc_api: resolve(
				root,
				"../shared_modules/nuc_api/supabase/api/server.ts",
			),
			nuc_admin: resolve(root, "../shared_modules/nuc_admin"),
			nuc_cms: resolve(root, "../shared_modules/nuc_cms"),
			nuc_crm: resolve(root, "../shared_modules/nuc_crm"),
			nuc_colors: resolve(root, "../shared_modules/nuc_colors"),
			nuc_languages: resolve(root, "../shared_modules/nuc_languages"),
			nuc_client: resolve(
				root,
				"../shared_modules/nuc_api/supabase/client.ts",
			),
			nuc_server: resolve(root, "src/server/nuc_server.ts"),
		},
		externals: {
			inline: ["vue", "vue-router", "@unhead/vue"],
		},
		handlers: [
			{
				route: "/api/contact-form",
				method: "post",
				handler: resolve(
					root,
					"../shared_modules/nuc_cms/server/api/contact-form.post.ts",
				),
			},
			{
				middleware: true,
				handler: resolve(
					root,
					"../shared_modules/nuc_cms/server/middleware/fix_smashed_urls.ts",
				),
			},
			{
				middleware: true,
				handler: resolve(
					root,
					"../shared_modules/nuc_cms/server/middleware/cms_redirects.ts",
				),
			},
			{
				middleware: true,
				handler: resolve(
					root,
					"../shared_modules/nuc_cms/server/middleware/frame_ancestors.ts",
				),
			},
			{
				middleware: true,
				handler: resolve(
					root,
					"../shared_modules/nuc_cms/server/middleware/cors.ts",
				),
			},
		],
		prerender: {
			crawlLinks: process.env.PRERENDER_CRAWL_LINKS === "true",
			failOnError: isPrerenderEnabled(),
			routes: [],
		},
		// Runs after worker `index.mjs` is written (public-assets is too early on CF).
		hooks: {
			compiled: injectFontPreloadsFromOutput,
		},
	},
};
