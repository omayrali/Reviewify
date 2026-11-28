#!/usr/bin/env bash
export AWS_PROFILE=floci MSYS_NO_PATHCONV=1
aws sts get-caller-identity --query Account --output text
set -a; source "$(dirname "$0")/../../server/.env"; set +a
: "${DB_PASSWORD:?Set DB_PASSWORD in server/.env}"
: "${EVIDENCE_BUCKET:?Set EVIDENCE_BUCKET in server/.env}"
: "${LOG_GROUP:?Set LOG_GROUP in server/.env}"
: "${LOG_STREAM:?Set LOG_STREAM in server/.env}"

DB_INSTANCE_ID=reviewfy-db

aws s3 mb "s3://$EVIDENCE_BUCKET" 2>/dev/null || echo "bucket exists"

aws events create-event-bus --name "${EVENT_BUS_NAME:-reviewify-events}" >/dev/null 2>&1 || echo "event bus exists"

aws logs create-log-group --log-group-name "$LOG_GROUP" 2>/dev/null || echo "log group exists"
aws logs create-log-stream --log-group-name "$LOG_GROUP" --log-stream-name "$LOG_STREAM" 2>/dev/null || echo "log stream exists"

if aws rds describe-db-instances --db-instance-identifier "$DB_INSTANCE_ID" >/dev/null 2>&1; then
  echo "database exists"
else
  aws rds create-db-instance \
    --db-instance-identifier "$DB_INSTANCE_ID" \
    --db-instance-class db.t3.micro \
    --engine postgres \
    --master-username admin \
    --master-user-password "$DB_PASSWORD" \
    --allocated-storage 20 >/dev/null
  echo "database created"
fi
