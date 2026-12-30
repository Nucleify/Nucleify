import { join } from "node:path";

import { collectFontHrefs } from "./collect_font_hrefs";
import { injectFontPreloadsIntoServerBundle } from "./inject_font_preloads_into_server_bundle";

/** Runs after worker emit - public-assets is too early on Cloudflare. */
export function injectFontPreloadsFromOutput(nitro: {
	options: { output: { publicDir: string; serverDir: string } };
}): void {
	const hrefs = collectFontHrefs(join(nitro.options.output.publicDir, "_nuxt"));
	const patched = injectFontPreloadsIntoServerBundle(
		nitro.options.output.serverDir,
		hrefs,
	);
	if (hrefs.length > 0 && patched === 0) {
		console.warn(
			"[nuc-font-preload] font list ready but placeholder not found in server bundle",
		);
	} else if (patched > 0) {
		console.info(
			`[nuc-font-preload] injected ${hrefs.length} font preload(s) into ${patched} server chunk(s)`,
		);
	}
}
