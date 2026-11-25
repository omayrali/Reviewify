import {
  ACTIVITY_ACTIONS,
  ACTIVITY_MESSAGES,
  ACTIVITY_TARGETS,
  ASSESSMENT_STATUS,
  CYCLE_STATUS,
  REOPEN_MESSAGES,
  REOPEN_STATUS,
  ROLES,
} from "../../../common/constants/index.js";
import { prisma } from "../../../common/database/prisma.js";
import { EVENTS, emitEvent } from "../../../common/events/index.js";
import { assertReviewAccess } from "../../../common/utils/access.util.js";
import { ConflictException } from "../../../common/utils/errorHandler.util.js";
import { activityLogger } from "../../../common/utils/logger.util.js";
import {
  findSelfAssessment,
  getEditState,
  getEffectiveDeadline,
  getReviewContext,
} from "../self-assessment.service.js";

const assertCycleActive = (cycle) => {
  if (cycle.status !== CYCLE_STATUS.ACTIVE) {
    throw new ConflictException(REOPEN_MESSAGES.CYCLE_NOT_ACTIVE);
  }
};

const assertSelfAssessmentLocked = async ({ reviewId, cycle }) => {
  const selfAssessment = await findSelfAssessment(reviewId);
  const status = selfAssessment ? selfAssessment.status : ASSESSMENT_STATUS.DRAFT;
  const effectiveDeadline = await getEffectiveDeadline(reviewId, cycle);
  const { isLocked } = getEditState({ cycle, status, effectiveDeadline });

  if (!isLocked) {
    throw new ConflictException(REOPEN_MESSAGES.NOT_LOCKED);
  }
};

const assertNoPendingRequest = async (reviewId) => {
  const pending = await prisma.reopenRequest.findFirst({
    where: { reviewId, status: REOPEN_STATUS.PENDING },
  });

  if (pending) {
    throw new ConflictException(REOPEN_MESSAGES.ALREADY_PENDING);
  }
};

export const createReopenRequest = async ({ user, reviewId, reason }) => {
  const context = await getReviewContext(reviewId);
  assertReviewAccess(user, context.review, { allow: [ROLES.EMPLOYEE] });

  assertCycleActive(context.cycle);
  await assertSelfAssessmentLocked({ reviewId, cycle: context.cycle });
  await assertNoPendingRequest(reviewId);

  const reopenRequest = await prisma.$transaction(async (tx) => {
    await tx.selfAssessment.upsert({
      where: { reviewId },
      create: { reviewId },
      update: {},
    });

    return tx.reopenRequest.create({
      data: { reviewId, reason, status: REOPEN_STATUS.PENDING },
    });
  });

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.REOPEN_REQUESTED,
    targetType: ACTIVITY_TARGETS.REOPEN_REQUEST,
    targetId: reopenRequest.id,
    message: ACTIVITY_MESSAGES.REOPEN_REQUESTED,
  });

  await emitEvent(EVENTS.REOPEN_REQUESTED, {
    reopenRequestId: reopenRequest.id,
    reviewId,
    employeeId: context.review.employeeId,
    managerId: context.review.managerId,
    reason,
  });

  return reopenRequest;
};
