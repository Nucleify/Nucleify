import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export function collectFontHrefs(cssDir: string): string[] {
	const urls = new Set<string>();
	if (!existsSync(cssDir)) return [];

	const fontUrlRe = /url\(\s*['"]?([^'")\s]+\.woff2)['"]?\s*\)/gi;

	for (const name of readdirSync(cssDir)) {
		if (!name.endsWith(".css")) continue;
		const css = readFileSync(join(cssDir, name), "utf-8");
		for (const match of css.matchAll(fontUrlRe)) {
			const raw = match[1];
			if (!raw) continue;
			const href = raw.startsWith("/")
				? raw
				: `/_nuxt/${raw.replace(/^\.\//, "")}`;
			urls.add(href);
		}
	}

	const preferred = [...urls].filter(
		(u) =>
			/Instrument_Sans|JetBrains_Mono/i.test(u) &&
			/(400|600|700|650)/.test(u),
	);
	return (preferred.length ? preferred : [...urls]).slice(0, 4);
}
