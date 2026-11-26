import { ASSESSMENT_STATE, ASSESSMENT_STATUS, REVIEW_STAGE_INDEX } from "@/constants";

export const getAssessmentState = (selfAssessment) => {
  if (selfAssessment.status === ASSESSMENT_STATUS.SUBMITTED) {
    return ASSESSMENT_STATE.SUBMITTED;
  }

  return selfAssessment.canEdit ? ASSESSMENT_STATE.IN_PROGRESS : ASSESSMENT_STATE.CLOSED;
};

export const getReviewStageIndex = (selfAssessment) => {
  const isSubmitted = selfAssessment.status === ASSESSMENT_STATUS.SUBMITTED;

  return isSubmitted ? REVIEW_STAGE_INDEX.MANAGER_REVIEW : REVIEW_STAGE_INDEX.SELF_ASSESSMENT;
};

export const getAssessmentProgress = (selfAssessment) => {
  const ratedIds = new Set(selfAssessment.ratings.map((rating) => rating.criterionId));
  const ratedCount = selfAssessment.criteria.filter((criterion) => ratedIds.has(criterion.id)).length;
  const hasAchievements = Boolean(selfAssessment.achievements?.trim());

  const total = selfAssessment.criteria.length + 1;
  const done = ratedCount + (hasAchievements ? 1 : 0);

  return { done, total, share: total ? done / total : 0 };
};

export const toRatingsMap = (ratings) => {
  return Object.fromEntries(ratings.map(({ criterionId, score }) => [criterionId, score]));
};

export const toRatingsList = (ratingsMap) => {
  return Object.entries(ratingsMap).map(([criterionId, score]) => ({ criterionId, score }));
};
