import "dotenv/config";

import { runLocalEvent } from "../../common/events/index.js";
import { serverLogger } from "../../common/utils/logger.util.js";
import { registerEventListeners } from "./index.js";

registerEventListeners();

export const handler = async (event) => {
  const messages = event.Records
    ? event.Records.map((record) => JSON.parse(record.body))
    : [event];

  for (const message of messages) {
    serverLogger.info(
      { event: message["detail-type"] },
      "Notification event received",
    );
    await runLocalEvent(message["detail-type"], message.detail);
  }
};
