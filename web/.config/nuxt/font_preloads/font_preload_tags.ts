export function fontPreloadTags(hrefs: string[]): string {
	return hrefs
		.map(
			(href) =>
				`<link rel="preload" as="font" type="font/woff2" href="${href}" crossorigin>`,
		)
		.join("");
}
