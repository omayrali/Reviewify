#!/usr/bin/env bash
set -euo pipefail

export AWS_PROFILE="${AWS_PROFILE:-floci}"
export MSYS_NO_PATHCONV=1

INFRA_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$INFRA_DIR/.."
SERVER_DIR="$ROOT_DIR/server"
CLIENT_DIR="$ROOT_DIR/client"
MODULES=(auth self-assessment cycle-org review-reporting notification)
DB_INSTANCE_ID="reviewfy-db"

step() {
  echo ""
  echo "==> $1"
}

step "1. AWS CLI profile"
bash "$INFRA_DIR/setup/setup-profile.sh"

step "2. Evidence bucket, event bus, app log group and database"
bash "$INFRA_DIR/setup/setup.sh"

step "3. Waiting for the database"
for attempt in $(seq 1 60); do
  STATUS=$(aws rds describe-db-instances --db-instance-identifier "$DB_INSTANCE_ID" \
    --query "DBInstances[0].DBInstanceStatus" --output text)
  if [ "$STATUS" = "available" ]; then
    break
  fi
  echo "Database is $STATUS, waiting"
  sleep 5
done
echo "Database is available"

step "4. Database tables"
(cd "$SERVER_DIR" && npx prisma migrate deploy)

if [ "${SEED:-no}" = "yes" ]; then
  step "4b. Test data (this resets the database)"
  (cd "$SERVER_DIR" && npm run seed)
fi

step "5. Secrets Manager"
(cd "$INFRA_DIR/setup" && node secrets.mjs)

step "6. IAM roles"
bash "$INFRA_DIR/setup/iam-roles.sh"

step "7. Log groups"
bash "$INFRA_DIR/setup/log-groups.sh"

step "8. Lambda zips and environments"
bash "$INFRA_DIR/lambda/package.sh"
(cd "$INFRA_DIR/lambda" && node lambda-env.mjs)

step "9. Lambdas"
for module in "${MODULES[@]}"; do
  bash "$INFRA_DIR/lambda/functions/$module.sh"
done

step "10. API Gateway"
bash "$INFRA_DIR/api/api-gateway.sh"
API_ID=$(aws apigatewayv2 get-apis --query "Items[?Name=='reviewify-api'].ApiId | [0]" --output text)

step "11. Events and email queue"
bash "$INFRA_DIR/events/event-rules.sh"

step "12. Daily jobs"
bash "$INFRA_DIR/events/scheduler.sh"
bash "$INFRA_DIR/events/reminder-scheduler.sh"

step "13. Frontend"
printf 'VITE_API_BASE_URL=http://localhost:4566/restapis/%s/\\$default/_user_request_/api/v1\nVITE_ROUTER=hash\n' "$API_ID" > "$CLIENT_DIR/.env.floci"
echo "Wrote client/.env.floci for API $API_ID"
bash "$INFRA_DIR/frontend/frontend.sh"

echo ""
echo "Deployment finished"
echo "API URL:      http://localhost:4566/restapis/$API_ID/\$default/_user_request_/api/v1"
echo "Frontend URL: http://localhost:4566/reviewify-frontend/index.html"
