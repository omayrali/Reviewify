import pino from "pino";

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
  activityPrinter.info({ actor, action, targetType, targetId }, message);
  await prisma.activityLog.create({ data: { actor, action, targetType, targetId, message } });
};
