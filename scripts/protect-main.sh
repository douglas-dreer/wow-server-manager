#!/usr/bin/env bash
# Aplica protecao na branch main: exige PR + checks da CI + revisao.
set -euo pipefail

REPO="${1:?uso: $0 <owner/repo>}"

gh api -X PUT "repos/${REPO}/branches/main/protection" \
  -H "Accept: application/vnd.github+json" \
  --input - <<'JSON'
{
  "required_status_checks": {
    "strict": true,
    "contexts": [
      "build+test (ubuntu-latest)",
      "build+test (windows-latest)",
      "build+test (macos-latest)",
      "main so aceita PR vindo de develop"
    ]
  },
  "enforce_admins": false,
  "required_pull_request_reviews": { "required_approving_review_count": 1 },
  "restrictions": null,
  "allow_force_pushes": false,
  "allow_deletions": false
}
JSON

echo "Protecao aplicada em ${REPO}#main"
