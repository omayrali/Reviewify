import * as Yup from "yup";

import { ASSESSMENT_TEXT_MAX_LENGTH, ASSESSMENT_VALIDATION_MESSAGES, SELF_ASSESSMENT_MESSAGES } from "@/constants";

const assessmentText = Yup.string().max(
  ASSESSMENT_TEXT_MAX_LENGTH,
  ASSESSMENT_VALIDATION_MESSAGES.TEXT_TOO_LONG(ASSESSMENT_TEXT_MAX_LENGTH),
);

export const selfAssessmentDraftSchema = Yup.object({
  achievements: assessmentText,
  challenges: assessmentText,
});

export const buildSelfAssessmentSubmitSchema = (criteria) => {
  const ratingRules = Object.fromEntries(
    criteria.map((criterion) => [
      criterion.id,
      Yup.number().required(SELF_ASSESSMENT_MESSAGES.RATE_REQUIRED(criterion.name)),
    ]),
  );

  return selfAssessmentDraftSchema.shape({
    achievements: assessmentText.trim().required(ASSESSMENT_VALIDATION_MESSAGES.ACHIEVEMENTS_REQUIRED),
    ratings: Yup.object(ratingRules),
  });
};
