import { prisma } from "../../common/database/prisma.js";
import { getReviewStatus as calculateReviewStatus } from "./review-status.js";

const getReviewStatus = async ({ reviewId }) => {
  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    select: {
      cycle: true,
      selfAssessment: { include: { reopenRequests: true } },
      managerReview: true,
    },
  });

  if (!review) {
    return null;
  }

  const reopenRequests = review.selfAssessment
    ? review.selfAssessment.reopenRequests
    : [];

  return calculateReviewStatus({
    cycle: review.cycle,
    selfAssessment: review.selfAssessment,
    managerReview: review.managerReview,
    reopenRequests,
  });
};

export const actions = {
  getReviewStatus,
};