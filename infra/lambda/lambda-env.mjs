import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { parseEnv } from "node:util";

import { SECRET_KEYS, SECRET_NAME } from "../setup/secret-keys.mjs";

const MODULES = ["auth", "self-assessment", "cycle-org", "review-reporting", "notification"];
const LAMBDA_CORS_ORIGIN = "http://localhost:4566,http://localhost:5173";

const envFile = new URL("../../server/.env", import.meta.url);
const buildDir = new URL("../../server/infra/build/", import.meta.url);

const { PORT, ...variables } = parseEnv(readFileSync(envFile, "utf8"));

for (const key of SECRET_KEYS) {
  delete variables[key];
}

const sharedVariables = {
  ...variables,
  NODE_ENV: "production",
  CORS_ORIGIN: LAMBDA_CORS_ORIGIN,
  AWS_ENDPOINT_URL: "http://host.docker.internal:4566",
  S3_PUBLIC_ENDPOINT: "http://localhost:4566",
  MODULE_TRANSPORT: "lambda",
  EVENT_BUS: "eventbridge",
  SECRET_NAME,
};

mkdirSync(buildDir, { recursive: true });

for (const module of MODULES) {
  const moduleVariables = {
    ...sharedVariables,
    SERVICE_NAME: module,
    LOG_GROUP: `/reviewify/${module}`,
    LOG_STREAM: "api",
  };

  const outputFile = new URL(`${module}-env.json`, buildDir);
  writeFileSync(outputFile, JSON.stringify({ Variables: moduleVariables }, null, 2));

  console.log(`Wrote server/infra/build/${module}-env.json`);
}
