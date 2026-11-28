#!/usr/bin/env bash
set -euo pipefail

export AWS_PROFILE="${AWS_PROFILE:-floci}"

cd "$(dirname "$0")/../../../server/infra/build"
ZIP_FILE="review-reporting.zip"
ENV_FILE="review-reporting-env.json"

FUNCTION_NAME="reviewify-review-reporting"
HANDLER="index.handler"
ROLE_ARN="arn:aws:iam::000000000000:role/reviewify-review-reporting-role"
RUNTIME="nodejs24.x"
TIMEOUT=30
MEMORY=512

if aws lambda get-function --function-name "$FUNCTION_NAME" >/dev/null 2>&1; then
  aws lambda update-function-code \
    --function-name "$FUNCTION_NAME" \
    --zip-file "fileb://$ZIP_FILE" >/dev/null
  aws lambda wait function-updated --function-name "$FUNCTION_NAME"

  aws lambda update-function-configuration \
    --function-name "$FUNCTION_NAME" \
    --handler "$HANDLER" \
    --role "$ROLE_ARN" \
    --runtime "$RUNTIME" \
    --timeout "$TIMEOUT" \
    --memory-size "$MEMORY" \
    --environment "file://$ENV_FILE" >/dev/null
  aws lambda wait function-updated --function-name "$FUNCTION_NAME"

  echo "Updated $FUNCTION_NAME"
else
  aws lambda create-function \
    --function-name "$FUNCTION_NAME" \
    --handler "$HANDLER" \
    --role "$ROLE_ARN" \
    --runtime "$RUNTIME" \
    --timeout "$TIMEOUT" \
    --memory-size "$MEMORY" \
    --zip-file "fileb://$ZIP_FILE" \
    --environment "file://$ENV_FILE" >/dev/null
  aws lambda wait function-active-v2 --function-name "$FUNCTION_NAME"

  echo "Created $FUNCTION_NAME"
fi
