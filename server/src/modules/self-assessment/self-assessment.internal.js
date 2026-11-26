import { EVENTS, REOPEN_STATUS } from "../../common/constants/index.js";
import { emitEvent } from "../../common/events/index.js";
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
    evidenceFiles: selfAssessment.evidenceFiles.map(({ id, fileName }) => ({
      id,
      fileName,
    })),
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
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      },
    },
    orderBy: [{ targetDate: "asc" }, { id: "asc" }],
  });
};

const rejectPendingReopenRequests = async ({ cycleId }) => {
  const { count } = await prisma.reopenRequest.updateMany({
    where: {
      status: REOPEN_STATUS.PENDING,
      selfAssessment: { review: { cycleId } },
    },
    data: {
      status: REOPEN_STATUS.REJECTED,
      decidedAt: new Date(),
      decidedById: null,
    },
  });

  return { rejectedCount: count };
};

const createSystemReopenRequest = async ({
  reviewId,
  employeeId,
  managerId,
  reason,
}) => {
  const [, reopenRequest] = await prisma.$transaction([
    prisma.selfAssessment.upsert({
      where: { reviewId },
      create: { reviewId },
      update: {},
    }),
    prisma.reopenRequest.create({
      data: { reviewId, reason, status: REOPEN_STATUS.PENDING },
    }),
  ]);

  await emitEvent(EVENTS.REOPEN_REQUESTED, {
    reopenRequestId: reopenRequest.id,
    reviewId,
    employeeId,
    managerId,
    reason,
  });

  return { reopenRequestId: reopenRequest.id };
};

export const actions = {
  getSelfAssessment,
  getGoalsSummary,
  rejectPendingReopenRequests,
  createSystemReopenRequest,
};
