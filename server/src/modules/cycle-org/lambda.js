import "dotenv/config";
import serverless from "serverless-http";

import { loadSecrets } from "../../configs/secrets.config.js";

await loadSecrets();

const { createApp } = await import("../../bootstrap.js");
const { actions } = await import("./cycle-org.internal.js");
const { cycleOrgModule } = await import("./cycle-org.routes.js");

const http = serverless(createApp([cycleOrgModule]));

export const handler = async (event, context) => {
  if (event.action) return actions[event.action](event.payload);
  return http(event, context);
};
