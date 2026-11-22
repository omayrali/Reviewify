import "dotenv/config";
import serverless from "serverless-http";

import { app } from "./src/bootstrap.js";

export const handler = serverless(app);