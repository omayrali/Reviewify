import {
  REVIEW_STATUS,
  ASSESSMENT_STATUS,
  REOPEN_STATUS,
} from "../../common/constants/index.js";
import { startOfTodayUtc } from "../../common/utils/date.util.js";

export const getEffectiveSelfDeadline = (cycle, reopenRequests) => {
  const approvedRequests = reopenRequests.filter(
    (request) => request.status === REOPEN_STATUS.APPROVED
  );

  if (approvedRequests.length === 0) {
    return cycle.selfAssessmentDeadline;
  }

  const latestRequest = [...approvedRequests].sort(
    (a, b) => b.decidedAt - a.decidedAt
  )[0];

  return latestRequest.newDeadline;
};

const calculateStatus = (selfAssessment, managerReview) => {
  if (managerReview) {
    return REVIEW_STATUS.COMPLETED;
  }
  if (!selfAssessment) {
    return REVIEW_STATUS.NOT_STARTED;
  }
  if (selfAssessment.status === ASSESSMENT_STATUS.DRAFT) {
    return REVIEW_STATUS.SELF_DRAFT;
  }
  return REVIEW_STATUS.SELF_SUBMITTED;
};

const isManagerReviewLate = (cycle, today) => {
  return today > cycle.managerReviewDeadline;
};

const isSelfAssessmentLate = (cycle, selfAssessment, reopenRequests, today) => {
  const isSubmitted =
    Boolean(selfAssessment) &&
    selfAssessment.status === ASSESSMENT_STATUS.SUBMITTED;
  const deadline = getEffectiveSelfDeadline(cycle, reopenRequests);

  return !isSubmitted && today > deadline;
};

export const getReviewStatus = ({
  cycle,
  selfAssessment,
  managerReview,
  reopenRequests,
}) => {
  const today = startOfTodayUtc();
  const status = calculateStatus(selfAssessment, managerReview);

  if (status === REVIEW_STATUS.COMPLETED) {
    return { status, isLate: false };
  }

  const isLate =
    isManagerReviewLate(cycle, today) ||
    isSelfAssessmentLate(cycle, selfAssessment, reopenRequests, today);

  return { status, isLate };
};