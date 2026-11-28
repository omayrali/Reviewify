import { EventEmitter } from "node:events";

import {
  EventBridgeClient,
  PutEventsCommand,
} from "@aws-sdk/client-eventbridge";

import { EVENT_SOURCE } from "../constants/index.js";
import { serverLogger } from "../utils/logger.util.js";

export const emitter = new EventEmitter();

const eventBridge = new EventBridgeClient({ region: process.env.AWS_REGION });

const runLocalListeners = async (name, payload) => {
  const listeners = emitter.listeners(name);

  const results = await Promise.allSettled(
    listeners.map(async (listener) => listener(payload)),
  );

  results.forEach((result, index) => {
    if (result.status === "rejected") {
      serverLogger.error(
        {
          err: result.reason,
          event: name,
          listener: listeners[index].name || "anonymous",
        },
        "Event listener failed",
      );
    }
  });
};

const publishToEventBridge = async (name, payload) => {
  try {
    const result = await eventBridge.send(
      new PutEventsCommand({
        Entries: [
          {
            EventBusName: process.env.EVENT_BUS_NAME,
            Source: EVENT_SOURCE,
            DetailType: name,
            Detail: JSON.stringify(payload),
          },
        ],
      }),
    );

    if (result.FailedEntryCount > 0) {
      serverLogger.error(
        { event: name, entries: result.Entries },
        "EventBridge rejected the event",
      );
    }
  } catch (err) {
    serverLogger.error(
      { err, event: name },
      "Failed to publish event to EventBridge",
    );
  }
};

export const emitEvent = async (name, payload) => {
  if (process.env.EVENT_BUS === "eventbridge") {
    return publishToEventBridge(name, payload);
  }

  runLocalListeners(name, payload);
};

export const runLocalEvent = runLocalListeners;
