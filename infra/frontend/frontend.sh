#!/usr/bin/env bash
set -euo pipefail

export AWS_PROFILE="${AWS_PROFILE:-floci}"
export MSYS_NO_PATHCONV=1

ROOT_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
CLIENT_DIR="$ROOT_DIR/client"
BUCKET="${FRONTEND_BUCKET:-reviewify-frontend}"

if ! grep -q "^VITE_API_BASE_URL=." "$CLIENT_DIR/.env.floci" 2>/dev/null; then
  echo "Set VITE_API_BASE_URL in client/.env.floci to the API Gateway URL first"
  exit 1
fi

(cd "$CLIENT_DIR" && npx vite build --mode floci --base ./)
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

aws s3api put-public-access-block \
  --bucket "$BUCKET" \
  --public-access-block-configuration "BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false"
echo "Turned off the public access block"

aws s3api put-bucket-policy \
  --bucket "$BUCKET" \
  --policy "{\"Version\":\"2012-10-17\",\"Statement\":[{\"Sid\":\"PublicRead\",\"Effect\":\"Allow\",\"Principal\":\"*\",\"Action\":\"s3:GetObject\",\"Resource\":\"arn:aws:s3:::$BUCKET/*\"}]}"
echo "Allowed public read"

(cd "$CLIENT_DIR" && aws s3 sync dist "s3://$BUCKET" --delete >/dev/null)
echo "Uploaded the frontend"

echo "Frontend URL: http://localhost:4566/$BUCKET/index.html"