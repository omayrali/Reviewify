import { GOAL_MESSAGES, ROLES } from "../../../common/constants/index.js";
import { prisma } from "../../../common/database/prisma.js";
// import { assertReviewAccess } from "../../../common/utils/access.util.js";
import { NotFoundException } from "../../../common/utils/errorHandler.util.js";
import { buildPage, getPaginationArgs } from "../../../common/utils/pagination.util.js";
import { getReviewContext } from "../self-assessment.service.js";

const goalInclude = {
  subGoals: { orderBy: { createdAt: "asc" } },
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
