import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { PLACEHOLDER } from "./constants";

/** Splice the tiny font-href JSON into the minify-safe placeholder. */
export function injectFontPreloadsIntoServerBundle(
	serverDir: string,
	hrefs: string[],
): number {
	if (!existsSync(serverDir)) return 0;

	const payload = JSON.stringify(JSON.stringify(hrefs));
	let patched = 0;

	const visit = (dir: string) => {
		for (const entry of readdirSync(dir, { withFileTypes: true })) {
			const fullPath = join(dir, entry.name);
			if (entry.isDirectory()) {
				visit(fullPath);
				continue;
			}
			if (!/\.(mjs|js)$/.test(entry.name)) continue;
			const source = readFileSync(fullPath, "utf-8");
			if (!source.includes(PLACEHOLDER)) continue;

			const next = source
				.replaceAll(`"${PLACEHOLDER}"`, payload)
				.replaceAll(`'${PLACEHOLDER}'`, payload);
			if (next === source) continue;
			writeFileSync(fullPath, next);
			patched += 1;
		}
	};

	visit(serverDir);
	return patched;
}
