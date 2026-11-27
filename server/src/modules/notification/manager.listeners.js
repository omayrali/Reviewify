import { EVENTS, NOTIFICATION_EMAILS, NOTIFICATION_TYPE } from "../../common/constants/index.js";
import { emitter } from "../../common/events/emitter.js";
import { getEmployeeName, notify } from "./notification.service.js";

const onReopenRequested = async ({ reviewId, employeeId, managerId, reason }) => {
  const employeeName = await getEmployeeName(employeeId);

  await notify({
    recipientId: managerId,
    reviewId,
    type: NOTIFICATION_TYPE.REOPEN_REQUESTED,
    email: NOTIFICATION_EMAILS.REOPEN_REQUESTED,
    data: { employeeName, reason },
  });
};

const onGoalsReadyForVerification = async ({ reviewId, employeeId, managerId, goalTitle }) => {
  const employeeName = await getEmployeeName(employeeId);

  await notify({
    recipientId: managerId,
    reviewId,
    type: NOTIFICATION_TYPE.GOALS_READY_FOR_VERIFICATION,
    email: NOTIFICATION_EMAILS.GOALS_READY_FOR_VERIFICATION,
    data: { employeeName, goalTitle },
  });
};

export const registerManagerListeners = () => {
  emitter.on(EVENTS.REOPEN_REQUESTED, onReopenRequested);
  emitter.on(EVENTS.GOALS_READY_FOR_VERIFICATION, onGoalsReadyForVerification);
};
