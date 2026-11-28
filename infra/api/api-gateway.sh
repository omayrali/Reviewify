#!/usr/bin/env bash
set -euo pipefail

export AWS_PROFILE="${AWS_PROFILE:-floci}"
export MSYS_NO_PATHCONV=1

API_NAME="reviewify-api"
LAMBDA_ARN_PREFIX="arn:aws:lambda:us-east-1:000000000000:function:reviewify"
MODULES=(auth self-assessment cycle-org review-reporting)

API_ID=$(aws apigatewayv2 get-apis --query "Items[?Name=='$API_NAME'].ApiId | [0]" --output text)

if [ "$API_ID" != "None" ]; then
  API_URL="http://$API_ID.execute-api.us-east-1.localhost:4566"
  echo "API $API_NAME already exists"
  echo "API URL: $API_URL"
  exit 0
fi

API_ID=$(aws apigatewayv2 create-api --name "$API_NAME" --protocol-type HTTP --query ApiId --output text)
echo "Created API $API_NAME"

for module in "${MODULES[@]}"; do
  LAMBDA_ARN="$LAMBDA_ARN_PREFIX-$module"

  INTEGRATION_ID=$(aws apigatewayv2 create-integration \
    --api-id "$API_ID" \
    --integration-type AWS_PROXY \
    --integration-uri "$LAMBDA_ARN" \
    --payload-format-version 2.0 \
    --query IntegrationId --output text)

  aws apigatewayv2 create-route \
    --api-id "$API_ID" \
    --route-key "ANY /api/v1/$module/{proxy+}" \
    --target "integrations/$INTEGRATION_ID" >/dev/null

  if [ "$module" = "auth" ]; then
    aws apigatewayv2 create-route \
      --api-id "$API_ID" \
      --route-key "GET /api/v1" \
      --target "integrations/$INTEGRATION_ID" >/dev/null

    aws apigatewayv2 create-route \
      --api-id "$API_ID" \
      --route-key "GET /api/v1/health" \
      --target "integrations/$INTEGRATION_ID" >/dev/null
  fi

  aws lambda add-permission \
    --function-name "reviewify-$module" \
    --statement-id "api-gateway-$API_ID" \
    --action lambda:InvokeFunction \
    --principal apigateway.amazonaws.com >/dev/null

  echo "Connected /api/v1/$module to reviewify-$module"
done

aws apigatewayv2 create-stage --api-id "$API_ID" --stage-name '$default' --auto-deploy >/dev/null
echo "Created stage \$default"

API_URL="http://$API_ID.execute-api.us-east-1.localhost:4566"
echo "API URL: $API_URL"
