import "dotenv/config";

import { runLocalEvent } from "../../common/events/index.js";
import { serverLogger } from "../../common/utils/logger.util.js";
import { registerEventListeners } from "./index.js";

registerEventListeners();

export const handler = async (event) => {
  const name = event["detail-type"];
  serverLogger.info({ event: name }, "Notification event received");
  await runLocalEvent(name, event.detail);
};
