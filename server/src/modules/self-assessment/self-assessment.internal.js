import { prisma } from "../../common/database/prisma.js";
import {
  findSelfAssessment,
  getEffectiveDeadline,
  getReviewContext,
} from "./self-assessment.service.js";

const getSelfAssessment = async ({ reviewId }) => {
  const selfAssessment = await findSelfAssessment(reviewId);

  if (!selfAssessment) {
    return null;
  }

  const { cycle } = await getReviewContext(reviewId);
  const effectiveDeadline = await getEffectiveDeadline(reviewId, cycle);

  return {
    status: selfAssessment.status,
    achievements: selfAssessment.achievements,
    challenges: selfAssessment.challenges,
    submittedAt: selfAssessment.submittedAt,
    effectiveDeadline,
    ratings: selfAssessment.ratings,
    evidenceFiles: selfAssessment.evidenceFiles.map(({ id, fileName }) => ({ id, fileName })),
  };
};

const getGoalsSummary = ({ reviewId }) => {
  return prisma.goal.findMany({
    where: { reviewId },
    select: {
      id: true,
      title: true,
      status: true,
      subGoals: {
        select: { title: true, employeeOutcome: true, managerOutcome: true },
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: [{ targetDate: "asc" }, { id: "asc" }],
  });
};

export const actions = {
  getSelfAssessment,
  getGoalsSummary,
};
