import { prisma } from "../../common/database/prisma.js";
import { runDailyCycleJob } from "./cycles/cycle.service.js";

export const actions = {
  getCycle: async ({ cycleId }) =>
    prisma.cycle.findUnique({ where: { id: cycleId } }),

  runDailyJob: async () => runDailyCycleJob(),

  getCycleParticipants: async ({ cycleId }) => {
    const cycle = await prisma.cycle.findUnique({
      where: { id: cycleId },
      select: {
        name: true,
        selfAssessmentDeadline: true,
        managerReviewDeadline: true,
        endDate: true,
        reviews: { select: { id: true, employeeId: true, managerId: true } },
      },
    });

    if (!cycle) {
      return null;
    }

    return {
      cycle: {
        name: cycle.name,
        selfAssessmentDeadline: cycle.selfAssessmentDeadline,
        managerReviewDeadline: cycle.managerReviewDeadline,
        endDate: cycle.endDate,
      },
      reviews: cycle.reviews.map((review) => ({
        reviewId: review.id,
        employeeId: review.employeeId,
        managerId: review.managerId,
      })),
    };
  },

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
