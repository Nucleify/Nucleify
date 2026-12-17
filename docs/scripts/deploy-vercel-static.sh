#!/usr/bin/env bash
# Upload local Astro output only. A monorepo `.vercel/repo.json` makes
# `vercel deploy docs/dist` package the whole repo and run remote install.
#
# Env:
#   VERCEL_ENV=production|preview  (default: production → --prod)
#   VERCEL_TOKEN                   (CI; local CLI auth if unset)
#   VERCEL_ORG_ID / VERCEL_PROJECT_ID  (optional; written into staged .vercel/)
set -euo pipefail

root="$(cd "$(dirname "$0")/../.." && pwd)"
dist="$root/docs/dist"
vercel_env="${VERCEL_ENV:-production}"

if [[ ! -d "$dist" ]]; then
	echo "Missing docs/dist — build @nucleify/docs first" >&2
	exit 1
fi

stage="$(mktemp -d "${TMPDIR:-/tmp}/nucleify-docs-static.XXXXXX")"
cleanup() { rm -rf "$stage"; }
trap cleanup EXIT

cp -a "$dist"/. "$stage"/
cat >"$stage/vercel.json" <<'EOF'
{
  "framework": null,
  "buildCommand": "",
  "installCommand": "",
  "outputDirectory": ".",
  "routes": [
    {
      "src": "/(.*)",
      "headers": {
        "Link": "</.well-known/api-catalog>; rel=\"api-catalog\", </.well-known/ai-catalog.json>; rel=\"ai-catalog\", </openapi.json>; rel=\"service-desc\", <https://docs.nucleify.io>; rel=\"service-doc\", </llms.txt>; rel=\"describedby\"",
        "Vary": "Accept",
        "Origin-Trial": "AlKSLWSP+0sYcDxfK0wOxatRmYElwZHKXzC+xkVJJW1791WZRKyg6XyCUBng83NgLn+JnQmQKDA3iOHwA5ijAQUAAABeeyJvcmlnaW4iOiJodHRwczovL251Y2xlaWZ5LmlvOjQ0MyIsImZlYXR1cmUiOiJXZWJNQ1AiLCJleHBpcnkiOjE4MDYzNjQ4MDAsImlzU3ViZG9tYWluIjp0cnVlfQ=="
      },
      "continue": true
    },
    {
      "src": "/index\\.md",
      "headers": {
        "Content-Type": "text/markdown; charset=utf-8",
        "X-Markdown-Tokens": "1539"
      },
      "continue": true
    },
    {
      "src": "/\\.well-known/search",
      "headers": {
        "Content-Type": "text/markdown; charset=utf-8",
        "Accept-Query": "q",
        "Cache-Control": "public, max-age=3600"
      },
      "continue": true
    },
    {
      "src": "/\\.well-known/api-catalog",
      "headers": {
        "Content-Type": "application/linkset+json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=3600"
      },
      "continue": true
    },
    {
      "src": "/\\.well-known/oauth-protected-resource",
      "headers": {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=3600"
      },
      "continue": true
    },
    {
      "src": "/\\.well-known/oauth-authorization-server",
      "headers": {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=3600"
      },
      "continue": true
    },
    {
      "src": "/((?!index\\.md|llms\\.txt|robots\\.txt|openapi\\.json|\\.well-known|_astro|img|favicon\\.ico).*)",
      "has": [
        {
          "type": "header",
          "key": "accept",
          "value": ".*text/markdown.*"
        }
      ],
      "headers": {
        "Content-Type": "text/markdown; charset=utf-8",
        "X-Markdown-Tokens": "1539"
      },
      "dest": "/index.md"
    },
    {
      "handle": "filesystem"
    }
  ]
}
EOF

if [[ -n "${VERCEL_ORG_ID:-}" && -n "${VERCEL_PROJECT_ID:-}" ]]; then
	mkdir -p "$stage/.vercel"
	printf '%s\n' "{\"orgId\":\"${VERCEL_ORG_ID}\",\"projectId\":\"${VERCEL_PROJECT_ID}\"}" \
		>"$stage/.vercel/project.json"
fi

deploy_args=(deploy . --yes -p nucleify-docs)
if [[ "$vercel_env" == "production" ]]; then
	deploy_args+=(--prod)
fi
if [[ -n "${VERCEL_TOKEN:-}" ]]; then
	deploy_args+=(--token "$VERCEL_TOKEN")
fi

cd "$stage"
pnpm dlx vercel@latest "${deploy_args[@]}"
