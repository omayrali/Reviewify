import { prisma } from "../../../common/database/prisma.js";
import {
  NotFoundException,
  ConflictException,
  BadRequestException,
} from "../../../common/utils/errorHandler.util.js";
import { startOfTodayUtc } from "../../../common/utils/date.util.js";
import { activityLogger } from "../../../common/utils/logger.util.js";
import { assertReviewAccess } from "../../../common/utils/access.util.js";
import { emitEvent, EVENTS } from "../../../common/events/index.js";
import { callModule } from "../../../common/modules/call-module.js";
import {
  ROLES,
  CYCLE_STATUS,
  ASSESSMENT_STATUS,
  GOAL_STATUS,
  ACTIVITY_ACTIONS,
  ACTIVITY_TARGETS,
  ACTIVITY_MESSAGES,
  CYCLE_MESSAGES,
  SELF_ASSESSMENT_MESSAGES,
  MANAGER_REVIEW_MESSAGES,
} from "../../../common/constants/index.js";
import { getReviewStatus } from "../review-status.js";

export const findCycle = async (cycleId) => {
  if (cycleId) {
    const cycle = await callModule("cycle-org", "getCycle", { cycleId });
    if (!cycle) {
      throw new NotFoundException(CYCLE_MESSAGES.NOT_FOUND);
    }
    return cycle;
  }

  const activeCycle = await prisma.cycle.findFirst({
    where: { status: CYCLE_STATUS.ACTIVE },
  });
  if (!activeCycle) {
    throw new NotFoundException(CYCLE_MESSAGES.NO_ACTIVE_CYCLE);
  }
  return activeCycle;
};

const countAchievedGoals = (goals) => {
  return goals.filter((goal) => goal.status === GOAL_STATUS.ACHIEVED).length;
};

const toPendingItem = (review, cycle) => {
  const selfAssessment = review.selfAssessment;
  const reopenRequests = selfAssessment ? selfAssessment.reopenRequests : [];

  const { status, isLate } = getReviewStatus({
    cycle,
    selfAssessment,
    managerReview: review.managerReview,
    reopenRequests,
  });

  return {
    reviewId: review.id,
    employee: review.employee,
    status,
    isLate,
    selfSubmittedAt: selfAssessment ? selfAssessment.submittedAt : null,
    goalsSummary: {
      total: review.goals.length,
      achieved: countAchievedGoals(review.goals),
    },
  };
};

const compareItems = (a, b) => {
  if (a.isLate !== b.isLate) {
    return a.isLate ? -1 : 1;
  }
  return a.employee.fullName.localeCompare(b.employee.fullName);
};

export const getPendingReviews = async ({ user, cycleId }) => {
  const cycle = await findCycle(cycleId);

  const reviews = await prisma.review.findMany({
    where: {
      cycleId: cycle.id,
      managerId: user.id,
      managerReview: null,
    },
    select: {
      id: true,
      employee: {
        select: {
          id: true,
          fullName: true,
          email: true,
          department: { select: { id: true, name: true } },
        },
      },
      selfAssessment: {
        select: {
          status: true,
          submittedAt: true,
          reopenRequests: true,
        },
      },
      managerReview: true,
      goals: { select: { status: true } },
    },
  });

  const items = reviews
    .map((review) => toPendingItem(review, cycle))
    .sort(compareItems);

  return {
    cycle: {
      id: cycle.id,
      name: cycle.name,
      managerReviewDeadline: cycle.managerReviewDeadline,
    },
    items,
  };
};

const findContextOrThrow = async (reviewId) => {
  const context = await callModule("cycle-org", "getReviewContext", {
    reviewId,
  });
  if (!context) {
    throw new NotFoundException(SELF_ASSESSMENT_MESSAGES.REVIEW_NOT_FOUND);
  }
  return context;
};

const assertCycleIsActive = (cycle) => {
  if (cycle.status !== CYCLE_STATUS.ACTIVE) {
    throw new ConflictException(MANAGER_REVIEW_MESSAGES.CYCLE_NOT_ACTIVE);
  }
};

const assertSelfAssessmentIsClosed = (cycle, selfAssessment) => {
  const isSubmitted =
    selfAssessment !== null &&
    selfAssessment.status === ASSESSMENT_STATUS.SUBMITTED;

  const deadline = selfAssessment
    ? selfAssessment.effectiveDeadline
    : cycle.selfAssessmentDeadline;
  const isDeadlinePassed = startOfTodayUtc() > deadline;

  if (!isSubmitted && !isDeadlinePassed) {
    throw new ConflictException(MANAGER_REVIEW_MESSAGES.SELF_ASSESSMENT_OPEN);
  }
};

const assertRatingsMatchCriteria = (criteria, ratings) => {
  const criteriaIds = criteria.map((criterion) => criterion.id);
  const ratedIds = ratings.map((rating) => rating.criterionId);

  if (new Set(ratedIds).size !== ratedIds.length) {
    throw new BadRequestException(SELF_ASSESSMENT_MESSAGES.DUPLICATE_CRITERIA);
  }

  const extraIds = ratedIds.filter((id) => !criteriaIds.includes(id));
  if (extraIds.length > 0) {
    throw new BadRequestException(SELF_ASSESSMENT_MESSAGES.INVALID_CRITERIA);
  }

  const missingCriteria = criteria.filter(
    (criterion) => !ratedIds.includes(criterion.id),
  );
  if (missingCriteria.length > 0) {
    const names = missingCriteria.map((criterion) => criterion.name).join(", ");
    throw new BadRequestException(
      `${SELF_ASSESSMENT_MESSAGES.MISSING_RATINGS}: ${names}`,
    );
  }
};

export const submitReview = async ({
  user,
  reviewId,
  ratings,
  overallRating,
  comments,
}) => {
  const context = await findContextOrThrow(reviewId);

  assertReviewAccess(user, context.review, { allow: [ROLES.MANAGER] });
  assertCycleIsActive(context.cycle);

  const [selfAssessment, existingReview] = await Promise.all([
    callModule("self-assessment", "getSelfAssessment", { reviewId }),
    prisma.managerReview.findUnique({
      where: { reviewId },
      select: { reviewId: true },
    }),
  ]);

  assertSelfAssessmentIsClosed(context.cycle, selfAssessment);

  if (existingReview) {
    throw new ConflictException(MANAGER_REVIEW_MESSAGES.ALREADY_SUBMITTED);
  }

  assertRatingsMatchCriteria(context.criteria, ratings);

  const managerReview = await prisma.$transaction(async (tx) => {
    const created = await tx.managerReview.create({
      data: { reviewId, overallRating, comments },
    });

    await tx.managerReviewRating.createMany({
      data: ratings.map((rating) => ({
        reviewId,
        cycleId: context.cycle.id,
        criterionId: rating.criterionId,
        score: rating.score,
      })),
    });

    return created;
  });

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.MANAGER_REVIEW_SUBMITTED,
    targetType: ACTIVITY_TARGETS.MANAGER_REVIEW,
    targetId: managerReview.reviewId,
    message: ACTIVITY_MESSAGES.MANAGER_REVIEW_SUBMITTED,
  });

  await emitEvent(EVENTS.MANAGER_REVIEW_SUBMITTED, {
    reviewId,
    employeeId: context.review.employeeId,
  });

  return managerReview;
};

export const getReviewDetails = async ({ user, reviewId }) => {
  const context = await findContextOrThrow(reviewId);

  assertReviewAccess(user, context.review, {
    allow: [ROLES.MANAGER, ROLES.HR],
  });

  const [employeeRow, selfAssessment, goals, managerReview, ratings] =
    await Promise.all([
      prisma.review.findUnique({
        where: { id: reviewId },
        select: {
          employee: {
            select: {
              id: true,
              fullName: true,
              email: true,
              department: { select: { id: true, name: true } },
            },
          },
        },
      }),
      callModule("self-assessment", "getSelfAssessment", { reviewId }),
      callModule("self-assessment", "getGoalsSummary", { reviewId }),
      prisma.managerReview.findUnique({ where: { reviewId } }),
      prisma.managerReviewRating.findMany({ where: { reviewId } }),
    ]);

  return {
    review: context.review,
    employee: employeeRow.employee,
    cycle: context.cycle,
    criteria: context.criteria,
    selfAssessment,
    goals,
    managerReview: managerReview ? { ...managerReview, ratings } : null,
  };
};
