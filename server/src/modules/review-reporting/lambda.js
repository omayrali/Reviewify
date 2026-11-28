import "dotenv/config";
import serverless from "serverless-http";

import { loadSecrets } from "../../configs/secrets.config.js";

await loadSecrets();

const { createApp } = await import("../../bootstrap.js");
const { actions } = await import("./review-reporting.internal.js");
const { reviewReportingModule } = await import("./review-reporting.routes.js");

const http = serverless(createApp([reviewReportingModule]));

export const handler = async (event, context) => {
  if (event.action) return actions[event.action](event.payload);
  return http(event, context);
};
