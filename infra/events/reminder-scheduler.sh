#!/usr/bin/env bash
set -euo pipefail

export AWS_PROFILE="${AWS_PROFILE:-floci}"
export MSYS_NO_PATHCONV=1

cd "$(dirname "$0")"

ROLE_NAME="reviewify-scheduler-role"
SCHEDULE_NAME="reviewify-daily-reminders"
SCHEDULE="${SCHEDULE:-cron(0 8 * * ? *)}"

if ! aws iam get-role --role-name "$ROLE_NAME" >/dev/null 2>&1; then
  echo "Role $ROLE_NAME is missing, run scheduler.sh first"
  exit 1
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
  --target "file://scheduler/daily-reminders-target.json" >/dev/null
echo "Schedule $SCHEDULE_NAME runs $SCHEDULE"
