import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { fontPreloadTags } from "./font_preload_tags";

export function injectFontPreloadsIntoHtml(dir: string, hrefs: string[]): void {
	const preloads = fontPreloadTags(hrefs);
	if (!preloads) return;

	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const fullPath = join(dir, entry.name);
		if (entry.isDirectory()) {
			injectFontPreloadsIntoHtml(fullPath, hrefs);
			continue;
		}
		if (!entry.name.endsWith(".html")) continue;
		let html = readFileSync(fullPath, "utf-8");
		if (html.includes('rel="preload" as="font"')) continue;
		html = html.replace("</head>", `${preloads}</head>`);
		writeFileSync(fullPath, html);
	}
}
