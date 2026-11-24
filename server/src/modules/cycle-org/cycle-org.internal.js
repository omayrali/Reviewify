import { prisma } from "../../common/database/prisma.js";

export const actions = {
  getCycle: async ({ cycleId }) =>
    prisma.cycle.findUnique({ where: { id: cycleId } }),

  getReviewContext: async ({ reviewId }) => {
    const review = await prisma.review.findUnique({
      where: { id: reviewId },
      include: {
        cycle: {
          include: { criteria: { include: { criterion: true } } },
        },
      },
    });

    if (!review) {
      return null;
    }

    const { cycle } = review;

    return {
      review: {
        id: review.id,
        employeeId: review.employeeId,
        managerId: review.managerId,
      },
      cycle: {
        id: cycle.id,
        status: cycle.status,
        startDate: cycle.startDate,
        endDate: cycle.endDate,
        selfAssessmentDeadline: cycle.selfAssessmentDeadline,
        managerReviewDeadline: cycle.managerReviewDeadline,
        goalsWeight: cycle.goalsWeight,
      },
      criteria: cycle.criteria.map((cycleCriterion) => ({
        id: cycleCriterion.criterion.id,
        name: cycleCriterion.criterion.name,
      })),
    };
  },
};
