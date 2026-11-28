import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";

import { SECRET_KEYS, SECRET_NAME } from "./secret-keys.mjs";

const envFile = new URL("../../server/.env", import.meta.url);
const variables = parseEnv(readFileSync(envFile, "utf8"));

const secrets = {};

for (const key of SECRET_KEYS) {
  secrets[key] = variables[key];
}

secrets.DATABASE_URL = secrets.DATABASE_URL.replace("localhost", "host.docker.internal");

const secretString = JSON.stringify(secrets);
const awsEnv = { ...process.env, AWS_PROFILE: process.env.AWS_PROFILE ?? "floci" };

const runAws = (args) => {
  execFileSync("aws", args, { env: awsEnv, stdio: "ignore" });
};

try {
  runAws(["secretsmanager", "create-secret", "--name", SECRET_NAME, "--secret-string", secretString]);
  console.log(`Created secret ${SECRET_NAME}`);
} catch {
  runAws(["secretsmanager", "put-secret-value", "--secret-id", SECRET_NAME, "--secret-string", secretString]);
  console.log(`Updated secret ${SECRET_NAME}`);
}
