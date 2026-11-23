import { EventEmitter } from "node:events";

import { serverLogger } from "../utils/logger.util.js";

export const EVENTS = Object.freeze({
  REOPEN_REQUESTED: "REOPEN_REQUESTED",
  REOPEN_DECIDED: "REOPEN_DECIDED",
  GOALS_READY_FOR_VERIFICATION: "GOALS_READY_FOR_VERIFICATION",
  SUBGOAL_MARKED: "SUBGOAL_MARKED",
  SELF_ASSESSMENT_DEADLINE_PASSED: "SELF_ASSESSMENT_DEADLINE_PASSED",
});

export const emitter = new EventEmitter();

export const emitEvent = async (name, payload) => {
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
