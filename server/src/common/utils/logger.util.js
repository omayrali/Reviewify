import pino from "pino";

import { sendLogEvent } from "../aws/cloudwatch.util.js";
import { ACTIVITY_MESSAGES, CLOUDWATCH_MESSAGES, LOCAL_SERVICE_NAME } from "../constants/index.js";
import { prisma } from "../database/prisma.js";

const createLogger = (name) =>
  pino({
    name,
    level: process.env.LOG_LEVEL ?? "info",
    transport: process.env.NODE_ENV === "development" ? { target: "pino-pretty" } : undefined,
  });

export const serverLogger = createLogger("server");

const activityPrinter = createLogger("activity");

export const activityLogger = async ({ actor, action, targetType, targetId, message }) => {
  const service = process.env.SERVICE_NAME ?? LOCAL_SERVICE_NAME;

  activityPrinter.info({ service, actor, action, targetType, targetId }, message);

  try {
    await sendLogEvent({ service, actor, action, targetType, targetId, message });
  } catch (error) {
    serverLogger.error({ err: error, action }, CLOUDWATCH_MESSAGES.SEND_FAILED);
  }

  try {
    await prisma.activityLog.create({ data: { actor, action, targetType, targetId, message } });
  } catch (error) {
    serverLogger.error({ err: error, action }, ACTIVITY_MESSAGES.SAVE_FAILED);
  }
};
