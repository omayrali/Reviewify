#!/usr/bin/env bash
set -euo pipefail

export AWS_PROFILE="${AWS_PROFILE:-floci}"
export MSYS_NO_PATHCONV=1

cd "$(dirname "$0")"

BUS_NAME="reviewify-events"
RULE_NAME="reviewify-to-email-queue"
QUEUE_NAME="reviewify-email-queue"
LAMBDA_NAME="reviewify-notification"
QUEUE_ARN="arn:aws:sqs:us-east-1:000000000000:$QUEUE_NAME"

QUEUE_URL=$(aws sqs create-queue --queue-name "$QUEUE_NAME" --query QueueUrl --output text)
aws sqs set-queue-attributes --queue-url "$QUEUE_URL" --attributes file://sqs/email-queue-attributes.json
echo "Queue $QUEUE_NAME ready"

aws events put-rule --name "$RULE_NAME" --event-bus-name "$BUS_NAME" \
  --event-pattern '{"source":["reviewify"]}' >/dev/null
aws events put-targets --rule "$RULE_NAME" --event-bus-name "$BUS_NAME" \
  --targets "Id=email-queue,Arn=$QUEUE_ARN" >/dev/null
echo "Rule $RULE_NAME sends events to $QUEUE_NAME"

MAPPING_ID=$(aws lambda list-event-source-mappings --function-name "$LAMBDA_NAME" \
  --event-source-arn "$QUEUE_ARN" --query "EventSourceMappings[0].UUID" --output text)

if [ -z "$MAPPING_ID" ] || [ "$MAPPING_ID" = "None" ]; then
  aws lambda create-event-source-mapping --function-name "$LAMBDA_NAME" \
    --event-source-arn "$QUEUE_ARN" --batch-size 5 >/dev/null
  echo "$LAMBDA_NAME now reads from $QUEUE_NAME"
else
  echo "$LAMBDA_NAME already reads from $QUEUE_NAME"
fi