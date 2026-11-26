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
import { startOfTodayUtc, toUtcDate } from "../../../common/utils/date.util.js";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "../../../common/utils/errorHandler.util.js";
import { activityLogger } from "../../../common/utils/logger.util.js";
import { buildPage, getPaginationArgs } from "../../../common/utils/pagination.util.js";
import {
  findSelfAssessment,
  getEditState,
  getEffectiveDeadline,
  getReviewContext,
} from "../self-assessment.service.js";

const reopenRequestSelect = {
  id: true,
  reviewId: true,
  reason: true,
  status: true,
  newDeadline: true,
  createdAt: true,
  decidedAt: true,
  selfAssessment: {
    select: {
      review: {
        select: {
          employee: { select: { id: true, fullName: true } },
        },
      },
    },
  },
};

const toReopenRequestResponse = (reopenRequest) => {
  const { selfAssessment, ...fields } = reopenRequest;

  return {
    ...fields,
    employee: selfAssessment.review.employee,
  };
};

const getVisibilityFilter = (user) => {
  if (user.role === ROLES.HR) {
    return {};
  }

  return {
    selfAssessment: {
      review: {
        OR: [{ employeeId: user.id }, { managerId: user.id }],
      },
    },
  };
};

const assertCycleActive = (cycle) => {
  if (cycle.status !== CYCLE_STATUS.ACTIVE) {
    throw new ConflictException(REOPEN_MESSAGES.CYCLE_NOT_ACTIVE);
  }
};

const assertManagerDeadlineNotPassed = (cycle) => {
  if (startOfTodayUtc() >= new Date(cycle.managerReviewDeadline)) {
    throw new ConflictException(REOPEN_MESSAGES.MANAGER_DEADLINE_PASSED);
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
  assertManagerDeadlineNotPassed(context.cycle);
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

export const listReopenRequests = async ({ user, status, reviewId, page, limit }) => {
  const where = {
    ...getVisibilityFilter(user),
    status,
    reviewId,
  };

  const [reopenRequests, total] = await prisma.$transaction([
    prisma.reopenRequest.findMany({
      where,
      select: reopenRequestSelect,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      ...getPaginationArgs({ page, limit }),
    }),
    prisma.reopenRequest.count({ where }),
  ]);

  const items = reopenRequests.map(toReopenRequestResponse);

  return buildPage({ items, total, page, limit });
};

const findReopenRequest = async (reopenRequestId) => {
  const reopenRequest = await prisma.reopenRequest.findUnique({
    where: { id: reopenRequestId },
  });

  if (!reopenRequest) {
    throw new NotFoundException(REOPEN_MESSAGES.NOT_FOUND);
  }

  return reopenRequest;
};

const assertPending = (reopenRequest) => {
  if (reopenRequest.status !== REOPEN_STATUS.PENDING) {
    throw new ConflictException(REOPEN_MESSAGES.NOT_PENDING);
  }
};

const assertNewDeadlineValid = (newDeadline, cycle) => {
  if (newDeadline <= startOfTodayUtc()) {
    throw new BadRequestException(REOPEN_MESSAGES.NEW_DEADLINE_NOT_IN_FUTURE);
  }

  if (newDeadline > new Date(cycle.managerReviewDeadline)) {
    throw new BadRequestException(REOPEN_MESSAGES.NEW_DEADLINE_AFTER_MANAGER_DEADLINE);
  }
};

const decisionActivity = {
  [REOPEN_STATUS.APPROVED]: {
    action: ACTIVITY_ACTIONS.REOPEN_APPROVED,
    message: ACTIVITY_MESSAGES.REOPEN_APPROVED,
  },
  [REOPEN_STATUS.REJECTED]: {
    action: ACTIVITY_ACTIONS.REOPEN_REJECTED,
    message: ACTIVITY_MESSAGES.REOPEN_REJECTED,
  },
};

export const decideReopenRequest = async ({ user, reopenRequestId, decision, newDeadline }) => {
  const reopenRequest = await findReopenRequest(reopenRequestId);
  const { reviewId } = reopenRequest;

  const context = await getReviewContext(reviewId);
  assertReviewAccess(user, context.review, { allow: [ROLES.MANAGER] });

  assertPending(reopenRequest);
  assertCycleActive(context.cycle);

  const isApproved = decision === REOPEN_STATUS.APPROVED;
  const newDeadlineValue = isApproved ? toUtcDate(newDeadline) : null;

  if (isApproved) {
    assertManagerDeadlineNotPassed(context.cycle);
    assertNewDeadlineValid(newDeadlineValue, context.cycle);
  }

  const decided = await prisma.$transaction(async (tx) => {
    if (isApproved) {
      await tx.selfAssessment.update({
        where: { reviewId },
        data: { status: ASSESSMENT_STATUS.DRAFT, submittedAt: null },
      });
    }

    return tx.reopenRequest.update({
      where: { id: reopenRequestId },
      data: {
        status: decision,
        newDeadline: newDeadlineValue,
        decidedAt: new Date(),
        decidedById: user.id,
      },
      select: reopenRequestSelect,
    });
  });

  const { action, message } = decisionActivity[decision];

  await activityLogger({
    actor: user.id,
    action,
    targetType: ACTIVITY_TARGETS.REOPEN_REQUEST,
    targetId: reopenRequestId,
    message,
  });

  await emitEvent(EVENTS.REOPEN_DECIDED, {
    reopenRequestId,
    reviewId,
    employeeId: context.review.employeeId,
    managerId: context.review.managerId,
    decision,
    newDeadline: newDeadlineValue,
  });

  return toReopenRequestResponse(decided);
};
