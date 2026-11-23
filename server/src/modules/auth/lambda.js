import "dotenv/config";
import serverless from "serverless-http";

import { createApp } from "../../bootstrap.js";
import { actions } from "./auth.internal.js";
import { authModule } from "./auth.routes.js";

const http = serverless(createApp([authModule]));

export const handler = async (event, context) => {
  if (event.action) return actions[event.action](event.payload);
  return http(event, context);
};
