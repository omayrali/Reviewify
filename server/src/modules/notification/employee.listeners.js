import { serverLogger } from "../../common/utils/logger.util.js";
import { EVENTS } from "../../common/constants/index.js";
import { emitter } from "../../common/events/emitter.js";

const onReopenDecided = async (payload) => {
  serverLogger.info(
    { event: EVENTS.REOPEN_DECIDED, payload },
    "Employee notified: reopen decided",
  );
};

const onSubgoalMarked = async (payload) => {
  serverLogger.info(
    { event: EVENTS.SUBGOAL_MARKED, payload },
    "Employee notified: sub-goal marked",
  );
};

export const registerEmployeeListeners = () => {
  emitter.on(EVENTS.REOPEN_DECIDED, onReopenDecided);
  emitter.on(EVENTS.SUBGOAL_MARKED, onSubgoalMarked);
};
