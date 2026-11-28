import { EVENTS, NOTIFICATION_EMAILS, NOTIFICATION_TYPE } from "../../common/constants/index.js";
import { emitter } from "../../common/events/emitter.js";
import { callModule } from "../../common/modules/call-module.js";
import { notify } from "./notification.service.js";

const formatDate = (date) => new Date(date).toDateString();

const getParticipants = (cycleId) => {
  return callModule("cycle-org", "getCycleParticipants", { cycleId });
};

const countReviewsPerManager = (reviews) => {
  const counts = {};

  for (const review of reviews) {
    counts[review.managerId] = (counts[review.managerId] ?? 0) + 1;
  }

  return counts;
};

const notifyEveryone = async (participants, email, data) => {
  for (const review of participants.reviews) {
    await notify({ recipientId: review.employeeId, reviewId: review.reviewId, email, data });
  }

  const managerIds = Object.keys(countReviewsPerManager(participants.reviews));

  for (const managerId of managerIds) {
    await notify({ recipientId: managerId, email, data });
  }
};

const onAccountCreated = async ({ employeeId, password }) => {
  await notify({
    recipientId: employeeId,
    type: NOTIFICATION_TYPE.ACCOUNT_CREATED,
    email: NOTIFICATION_EMAILS.ACCOUNT_CREATED,
    data: { password },
  });
};

const onAccountDeactivated = async ({ employeeId }) => {
  await notify({
    recipientId: employeeId,
    email: NOTIFICATION_EMAILS.ACCOUNT_DEACTIVATED,
  });
};

const onAccountReactivated = async ({ employeeId }) => {
  await notify({
    recipientId: employeeId,
    email: NOTIFICATION_EMAILS.ACCOUNT_REACTIVATED,
  });
};

const onCycleActivated = async ({ cycleId }) => {
  const participants = await getParticipants(cycleId);

  if (!participants) {
    return;
  }

  const { cycle, reviews } = participants;

  for (const review of reviews) {
    await notify({
      recipientId: review.employeeId,
      reviewId: review.reviewId,
      email: NOTIFICATION_EMAILS.CYCLE_ACTIVATED_EMPLOYEE,
      data: { cycleName: cycle.name, selfAssessmentDeadline: formatDate(cycle.selfAssessmentDeadline) },
    });
  }

  const reviewCounts = countReviewsPerManager(reviews);

  for (const managerId of Object.keys(reviewCounts)) {
    await notify({
      recipientId: managerId,
      email: NOTIFICATION_EMAILS.CYCLE_ACTIVATED_MANAGER,
      data: {
        cycleName: cycle.name,
        reviewCount: reviewCounts[managerId],
        managerReviewDeadline: formatDate(cycle.managerReviewDeadline),
      },
    });
  }
};

const onCycleDeadlinesExtended = async ({ cycleId }) => {
  const participants = await getParticipants(cycleId);

  if (!participants) {
    return;
  }

  const { cycle } = participants;

  await notifyEveryone(participants, NOTIFICATION_EMAILS.CYCLE_DEADLINES_EXTENDED, {
    cycleName: cycle.name,
    selfAssessmentDeadline: formatDate(cycle.selfAssessmentDeadline),
    managerReviewDeadline: formatDate(cycle.managerReviewDeadline),
    endDate: formatDate(cycle.endDate),
  });
};

const onCycleClosed = async ({ cycleId }) => {
  const participants = await getParticipants(cycleId);

  if (!participants) {
    return;
  }

  await notifyEveryone(participants, NOTIFICATION_EMAILS.CYCLE_CLOSED, {
    cycleName: participants.cycle.name,
  });
};

export const registerCycleListeners = () => {
  emitter.on(EVENTS.ACCOUNT_CREATED, onAccountCreated);
  emitter.on(EVENTS.ACCOUNT_DEACTIVATED, onAccountDeactivated);
  emitter.on(EVENTS.ACCOUNT_REACTIVATED, onAccountReactivated);
  emitter.on(EVENTS.CYCLE_ACTIVATED, onCycleActivated);
  emitter.on(EVENTS.CYCLE_DEADLINES_EXTENDED, onCycleDeadlinesExtended);
  emitter.on(EVENTS.CYCLE_CLOSED, onCycleClosed);
};
