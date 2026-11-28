#!/usr/bin/env bash
set -euo pipefail

export AWS_PROFILE="${AWS_PROFILE:-floci}"
export MSYS_NO_PATHCONV=1

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
CLIENT_DIR="$ROOT_DIR/client"
BUCKET="${FRONTEND_BUCKET:-reviewify-frontend}"

if [ ! -f "$CLIENT_DIR/.env.floci" ]; then
  echo "client/.env.floci is missing, add VITE_API_BASE_URL for the API Gateway first"
  exit 1
fi

(cd "$CLIENT_DIR" && npx vite build --mode floci)
echo "Built the frontend"

if aws s3api head-bucket --bucket "$BUCKET" >/dev/null 2>&1; then
  echo "Bucket $BUCKET already exists"
else
  aws s3api create-bucket --bucket "$BUCKET" >/dev/null
  echo "Created bucket $BUCKET"
fi

aws s3api put-bucket-website \
  --bucket "$BUCKET" \
  --website-configuration '{"IndexDocument":{"Suffix":"index.html"},"ErrorDocument":{"Key":"index.html"}}'
echo "Turned on website hosting"

aws s3api put-bucket-policy \
  --bucket "$BUCKET" \
  --policy "{\"Version\":\"2012-10-17\",\"Statement\":[{\"Sid\":\"PublicRead\",\"Effect\":\"Allow\",\"Principal\":\"*\",\"Action\":\"s3:GetObject\",\"Resource\":\"arn:aws:s3:::$BUCKET/*\"}]}"
echo "Allowed public read"

aws s3 sync "$CLIENT_DIR/dist" "s3://$BUCKET" --delete >/dev/null
echo "Uploaded the frontend"

echo "Try these addresses in the browser:"
echo "  http://$BUCKET.s3-website.localhost.localstack.cloud:4566"
echo "  http://localhost:4566/$BUCKET/index.html"
