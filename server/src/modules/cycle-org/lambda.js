import "dotenv/config";
import serverless from "serverless-http";

import { createApp } from "../../bootstrap.js";
import { actions } from "./cycle-org.internal.js";
import { cycleOrgModule } from "./cycle-org.routes.js";

const http = serverless(createApp([cycleOrgModule]));

export const handler = async (event, context) => {
  if (event.action) return actions[event.action](event.payload);
  return http(event, context);
};
