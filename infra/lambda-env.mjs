import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { parseEnv } from "node:util";

const MODULES = ["auth", "self-assessment", "cycle-org", "review-reporting", "notification"];

const envFile = new URL("../server/.env", import.meta.url);
const buildDir = new URL("../server/infra/build/", import.meta.url);

const { PORT, ...variables } = parseEnv(readFileSync(envFile, "utf8"));

const sharedVariables = {
  ...variables,
  NODE_ENV: "production",
  DATABASE_URL: variables.DATABASE_URL.replace("localhost", "host.docker.internal"),
  AWS_ENDPOINT_URL: "http://host.docker.internal:4566",
  MODULE_TRANSPORT: "lambda",
  EVENT_BUS: "eventbridge",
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
