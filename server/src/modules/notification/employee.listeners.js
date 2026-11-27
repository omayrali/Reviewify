import {
  EVENTS,
  NOTIFICATION_EMAILS,
  NOTIFICATION_TYPE,
  OUTCOME_LABELS,
  REOPEN_STATUS,
} from "../../common/constants/index.js";
import { emitter } from "../../common/events/emitter.js";
import { notify } from "./notification.service.js";

const onReopenDecided = async ({ reviewId, employeeId, decision, newDeadline }) => {
  const isApproved = decision === REOPEN_STATUS.APPROVED;

  const email = isApproved ? NOTIFICATION_EMAILS.REOPEN_APPROVED : NOTIFICATION_EMAILS.REOPEN_REJECTED;
  const data = isApproved ? { newDeadline: new Date(newDeadline).toDateString() } : {};

  await notify({
    recipientId: employeeId,
    reviewId,
    type: NOTIFICATION_TYPE.REOPEN_DECISION,
    email,
    data,
  });
};

const onSubgoalMarked = async ({ reviewId, employeeId, subGoalTitle, managerOutcome }) => {
  await notify({
    recipientId: employeeId,
    reviewId,
    email: NOTIFICATION_EMAILS.SUBGOAL_MARKED,
    data: { subGoalTitle, outcome: OUTCOME_LABELS[managerOutcome] },
  });
};

export const registerEmployeeListeners = () => {
  emitter.on(EVENTS.REOPEN_DECIDED, onReopenDecided);
  emitter.on(EVENTS.SUBGOAL_MARKED, onSubgoalMarked);
};
