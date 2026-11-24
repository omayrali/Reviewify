import {
  ACTIVITY_ACTIONS,
  ACTIVITY_MESSAGES,
  ACTIVITY_TARGETS,
  CYCLE_STATUS,
  GOAL_MESSAGES,
  GOAL_STATUS,
  ROLES,
} from "../../../common/constants/index.js";
import { prisma } from "../../../common/database/prisma.js";
// import { assertReviewAccess } from "../../../common/utils/access.util.js";
import { toUtcDate } from "../../../common/utils/date.util.js";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "../../../common/utils/errorHandler.util.js";
import { activityLogger } from "../../../common/utils/logger.util.js";
import { buildPage, getPaginationArgs } from "../../../common/utils/pagination.util.js";
import { getReviewContext } from "../self-assessment.service.js";

const goalInclude = {
  subGoals: { orderBy: { createdAt: "asc" } },
};

const assertCycleActive = (cycle) => {
  if (cycle.status !== CYCLE_STATUS.ACTIVE) {
    throw new ConflictException(GOAL_MESSAGES.CYCLE_NOT_ACTIVE);
  }
};

const assertTargetDateWithinCycle = (targetDate, cycle) => {
  if (targetDate > new Date(cycle.endDate)) {
    throw new BadRequestException(GOAL_MESSAGES.TARGET_DATE_AFTER_CYCLE_END);
  }
};

const findGoal = async (goalId) => {
  const goal = await prisma.goal.findUnique({
    where: { id: goalId },
    include: goalInclude,
  });

  if (!goal) {
    throw new NotFoundException(GOAL_MESSAGES.NOT_FOUND);
  }

  return goal;
};

export const listGoals = async ({ user, reviewId, page, limit }) => {
  const context = await getReviewContext(reviewId);
  // assertReviewAccess(user, context.review, {
  //   allow: [ROLES.EMPLOYEE, ROLES.MANAGER, ROLES.HR],
  // });

  const where = { reviewId: context.review.id };

  const [items, total] = await prisma.$transaction([
    prisma.goal.findMany({
      where,
      include: goalInclude,
      orderBy: [{ targetDate: "asc" }, { id: "asc" }],
      ...getPaginationArgs({ page, limit }),
    }),
    prisma.goal.count({ where }),
  ]);

  return buildPage({ items, total, page, limit });
};

export const getGoal = async ({ user, goalId }) => {
  const goal = await findGoal(goalId);

  const context = await getReviewContext(goal.reviewId);
  // assertReviewAccess(user, context.review, {
  //   allow: [ROLES.EMPLOYEE, ROLES.MANAGER, ROLES.HR],
  // });

  return goal;
};

export const createGoal = async ({ user, reviewId, title, description, targetDate, subGoals }) => {
  const context = await getReviewContext(reviewId);
  // assertReviewAccess(user, context.review, { allow: [ROLES.MANAGER] });

  assertCycleActive(context.cycle);

  const targetDateValue = toUtcDate(targetDate);
  assertTargetDateWithinCycle(targetDateValue, context.cycle);

  const goal = await prisma.goal.create({
    data: {
      reviewId,
      title,
      description,
      targetDate: targetDateValue,
      status: GOAL_STATUS.IN_PROGRESS,
      subGoals: {
        create: subGoals.map((subGoal) => ({ title: subGoal.title })),
      },
    },
    include: goalInclude,
  });

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.GOAL_CREATED,
    targetType: ACTIVITY_TARGETS.GOAL,
    targetId: goal.id,
    message: ACTIVITY_MESSAGES.GOAL_CREATED,
  });

  return goal;
};
