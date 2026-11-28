import "dotenv/config";

import { loadSecrets } from "../../configs/secrets.config.js";

await loadSecrets();

const { runLocalEvent } = await import("../../common/events/index.js");
const { serverLogger } = await import("../../common/utils/logger.util.js");
const { registerEventListeners } = await import("./index.js");
const { actions } = await import("./notification.internal.js");

registerEventListeners();

export const handler = async (event) => {
  if (event.action) return actions[event.action](event.payload);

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
