export function isPrerenderEnabled(): boolean {
	if (process.env.CI === 'true') return false
	if (process.env.PRERENDER === 'false') return false
	return true
}
