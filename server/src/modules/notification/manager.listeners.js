import { serverLogger } from "../../common/utils/logger.util.js";
import { EVENTS } from "../../common/constants/index.js";
import { emitter } from "../../common/events/emitter.js";

const onReopenRequested = async (payload) => {
  serverLogger.info({ event: EVENTS.REOPEN_REQUESTED, payload }, "Manager notified: reopen requested");
};

const onGoalsReadyForVerification = async (payload) => {
  serverLogger.info(
    { event: EVENTS.GOALS_READY_FOR_VERIFICATION, payload },
    "Manager notified: goals ready for verification",
  );
};

const onSelfAssessmentDeadlinePassed = async (payload) => {
  serverLogger.info(
    { event: EVENTS.SELF_ASSESSMENT_DEADLINE_PASSED, payload },
    "Manager notified: self-assessment deadline passed",
  );
};

export const registerManagerListeners = () => {
  emitter.on(EVENTS.REOPEN_REQUESTED, onReopenRequested);
  emitter.on(EVENTS.GOALS_READY_FOR_VERIFICATION, onGoalsReadyForVerification);
  emitter.on(EVENTS.SELF_ASSESSMENT_DEADLINE_PASSED, onSelfAssessmentDeadlinePassed);
};
