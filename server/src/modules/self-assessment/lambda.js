import "dotenv/config";
import serverless from "serverless-http";

import { loadSecrets } from "../../configs/secrets.config.js";

await loadSecrets();

const { createApp } = await import("../../bootstrap.js");
const { actions } = await import("./self-assessment.internal.js");
const { selfAssessmentModule } = await import("./self-assessment.routes.js");

const http = serverless(createApp([selfAssessmentModule]));

export const handler = async (event, context) => {
  if (event.action) return actions[event.action](event.payload);
  return http(event, context);
};
