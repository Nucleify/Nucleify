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
printf '%s\n' '{"framework":null,"buildCommand":"","installCommand":"","outputDirectory":"."}' >"$stage/vercel.json"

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
