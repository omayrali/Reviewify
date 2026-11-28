#!/usr/bin/env bash
set -euo pipefail

export AWS_PROFILE="${AWS_PROFILE:-floci}"
export MSYS_NO_PATHCONV=1

cd "$(dirname "$0")"

ROLE_NAME="reviewify-scheduler-role"
SCHEDULE_NAME="reviewify-daily-cycle-job"
SCHEDULE="${SCHEDULE:-cron(5 0 * * ? *)}"

if aws iam get-role --role-name "$ROLE_NAME" >/dev/null 2>&1; then
  echo "Role $ROLE_NAME already exists"
else
  aws iam create-role \
    --role-name "$ROLE_NAME" \
    --assume-role-policy-document "file://../iam/scheduler-trust-policy.json" >/dev/null
fi

aws iam put-role-policy \
  --role-name "$ROLE_NAME" \
  --policy-name "reviewify-scheduler-permissions" \
  --policy-document "file://../iam/scheduler-policy.json"
echo "Updated permissions for $ROLE_NAME"

if aws scheduler get-schedule --name "$SCHEDULE_NAME" >/dev/null 2>&1; then
  ACTION="update-schedule"
else
  ACTION="create-schedule"
fi

aws scheduler "$ACTION" \
  --name "$SCHEDULE_NAME" \
  --schedule-expression "$SCHEDULE" \
  --flexible-time-window Mode=OFF \
  --target "file://scheduler/daily-job-target.json" >/dev/null
echo "Schedule $SCHEDULE_NAME runs $SCHEDULE"