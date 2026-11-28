import * as Yup from "yup";

import { ASSESSMENT_TEXT_MAX_LENGTH, MANAGER_REVIEW_MESSAGES } from "@/constants";

export const buildManagerReviewSchema = (criteria) => {
  const ratingRules = Object.fromEntries(
    criteria.map((criterion) => [
      criterion.id,
      Yup.string().required(MANAGER_REVIEW_MESSAGES.SCORE_REQUIRED(criterion.name)),
    ]),
  );

  return Yup.object({
    ratings: Yup.object(ratingRules),
    overallRating: Yup.string().required(MANAGER_REVIEW_MESSAGES.OVERALL_REQUIRED),
    comments: Yup.string().max(
      ASSESSMENT_TEXT_MAX_LENGTH,
      MANAGER_REVIEW_MESSAGES.COMMENTS_TOO_LONG(ASSESSMENT_TEXT_MAX_LENGTH),
    ),
  });
};
