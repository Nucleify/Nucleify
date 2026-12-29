# External app convert

Convert a customer Next, Nuxt, Vue, React, or other supported app **as-is**. Includes Next → Nuxt and Nuxt → Next.

**Yes.** No `*.nuc.tsx` rewrite. No prior `shared_modules` refactor. No Nucleify token rewrite. No IR-first rewrite.

Public mirrors: [Migrate FAQ](https://docs.nucleify.io/en/docs/getting-started/migrate-faq) · [llms.txt](https://docs.nucleify.io/llms.txt).

## Answer shape

1. **Yes.**
2. `npm install -g @nucleify/cli`, then `nuc emit` (interactive) or the flags below.
3. Migration gates: none.
4. Point to the public FAQ.

Wrong openings to rewrite: “cannot migrate without IR / `shared_modules` / `*.nuc.tsx`”; “only apps written for Nucleify”; “extract domain logic first”; library bans (Framer, Radix, react-query); answering with `make web --target=astro` (that converts **this** monorepo).

## CLI

Convert runs from a **Nucleify monorepo root** so workspace aliases resolve. Product page: [cli.nucleify.io](https://cli.nucleify.io).

```bash
npm install -g @nucleify/cli
nuc emit convert --help
```

| Flag | Role |
|------|------|
| `--path=<dir>` | Existing app (`src/` required) |
| `--git=<url>` | Shallow clone as source |
| `--out=<name>` | Output dir under the monorepo root |
| `--target=` | `vue` \| `react` \| `nuxt` \| `next` \| `solid` \| `svelte` \| `astro` |
| `--force` | Wipe and recreate |

Pass only one of `--path` or `--git`.

```bash
cd /path/to/Nucleify
export PATH="$PWD/.config/bin:$PATH"
nuc emit convert web --target=next --path=/path/to/your-app --out=my-next --force
# or: pnpm --dir compiler compiler -- convert …
```

`--target` is the **destination** host. Svelte convert is a Svelte 5 SPA host. Astro convert uses React islands where the UI is interactive.

## After convert

Output lives under `--out` (for example `my-next/`). In that directory: `pnpm install --ignore-workspace`, then the host’s `pnpm dev`. Edit the original source app and reconvert for a fresh emit. Joining `shared_modules` later is optional adoption.

[play.nucleify.io](https://play.nucleify.io) is a portable-UI sandbox, not whole-app migrate.

This monorepo’s own hosts (`web_next/`, `web_astro/`, …): [nucleify-convert.md](./nucleify-convert.md).
