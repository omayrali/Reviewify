import "dotenv/config";
import serverless from "serverless-http";

import { createApp } from "../../bootstrap.js";
import { actions } from "./review-reporting.internal.js";
import { reviewReportingModule } from "./review-reporting.routes.js";

const http = serverless(createApp([reviewReportingModule]));

export const handler = async (event, context) => {
  if (event.action) return actions[event.action](event.payload);
  return http(event, context);
};
