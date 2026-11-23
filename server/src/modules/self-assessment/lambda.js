import "dotenv/config";
import serverless from "serverless-http";

import { createApp } from "../../bootstrap.js";
import { actions } from "./self-assessment.internal.js";
import { selfAssessmentModule } from "./self-assessment.routes.js";

const http = serverless(createApp([selfAssessmentModule]));

export const handler = async (event, context) => {
  if (event.action) return actions[event.action](event.payload);
  return http(event, context);
};
