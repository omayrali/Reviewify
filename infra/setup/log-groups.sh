#!/usr/bin/env bash
set -euo pipefail

export AWS_PROFILE="${AWS_PROFILE:-floci}"

MODULES=(auth self-assessment cycle-org review-reporting notification)
LOG_STREAM="api"

for module in "${MODULES[@]}"; do
  log_group="/reviewify/$module"

  if aws logs create-log-group --log-group-name "$log_group" 2>/dev/null; then
    echo "Created log group $log_group"
  else
    echo "Log group $log_group already exists"
  fi

  if aws logs create-log-stream --log-group-name "$log_group" --log-stream-name "$LOG_STREAM" 2>/dev/null; then
    echo "Created log stream $LOG_STREAM in $log_group"
  else
    echo "Log stream $LOG_STREAM in $log_group already exists"
  fi
done
