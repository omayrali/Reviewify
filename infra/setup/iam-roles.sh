#!/usr/bin/env bash
set -euo pipefail

export AWS_PROFILE="${AWS_PROFILE:-floci}"

cd "$(dirname "$0")/../iam"
MODULES=(auth self-assessment cycle-org review-reporting notification)

for module in "${MODULES[@]}"; do
  role_name="reviewify-$module-role"

  if aws iam get-role --role-name "$role_name" >/dev/null 2>&1; then
    echo "Role $role_name already exists"
  else
    aws iam create-role \
      --role-name "$role_name" \
      --assume-role-policy-document "file://trust-policy.json" >/dev/null
  fi

  aws iam put-role-policy \
    --role-name "$role_name" \
    --policy-name "reviewify-$module-permissions" \
    --policy-document "file://$module-policy.json"
  echo "Updated permissions for $role_name"
done
