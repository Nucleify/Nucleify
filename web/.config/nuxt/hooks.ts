import { cpSync, existsSync, lstatSync, readdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

import {
	collectFontHrefs,
	injectFontPreloadsFromOutput,
	injectFontPreloadsIntoHtml,
} from "./font_preloads";

const monorepoRoot = resolve(process.cwd(), "..");

export const hooksConfig = {
	hooks: {
		"pages:extend"(
			pages: { name?: string; path?: string; file?: string }[],
		) {
			const blogDir = resolve(
				monorepoRoot,
				"shared_modules/nuc_cms/pages/blog",
			);
			pages.push(
				{
					name: "lang-blog-index",
					path: "/:lang()/blog",
					file: resolve(blogDir, "index.vue"),
				},
				{
					name: "lang-blog-slug",
					path: "/:lang()/blog/:slug()",
					file: resolve(blogDir, "[slug].vue"),
				},
			);
		},

		"nitro:build:public-assets": (nitro: {
			options: {
				rootDir: string;
				output: { publicDir: string; serverDir: string };
			};
		}) => {
			const publicDir = join(nitro.options.rootDir, "public");
			const outputDir = nitro.options.output.publicDir;
			if (existsSync(publicDir)) {
				for (const entry of readdirSync(publicDir, { withFileTypes: true })) {
					if (entry.name.startsWith(".")) continue;
					const srcPath = join(publicDir, entry.name);
					const destPath = join(outputDir, entry.name);
					try {
						// Dereference symlinks so destination has actual content or replaces symlink
						if (existsSync(destPath) || lstatSync(destPath, { throwIfNoEntry: false })) {
							rmSync(destPath, { recursive: true, force: true });
						}
						cpSync(srcPath, destPath, {
							recursive: true,
							dereference: true,
							force: true,
						});
					} catch {
						// Ignore if already copied by Nitro
					}
				}
			}

			const hrefs = collectFontHrefs(join(outputDir, "_nuxt"));
			injectFontPreloadsIntoHtml(outputDir, hrefs);
		},

		"nitro:compiled": injectFontPreloadsFromOutput,
	},
} as const;
