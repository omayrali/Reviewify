import { z } from "zod";

import {
  ASSESSMENT_TEXT_MAX_LENGTH,
  SCORE_MAX,
  SCORE_MIN,
  SELF_ASSESSMENT_MESSAGES,
} from "../../common/constants/index.js";

export const reviewIdParamsSchema = z.object({
  reviewId: z.uuid(),
});

const ratingSchema = z.object({
  criterionId: z.uuid(),
  score: z
    .number()
    .int(SELF_ASSESSMENT_MESSAGES.SCORE_RANGE)
    .min(SCORE_MIN, SELF_ASSESSMENT_MESSAGES.SCORE_RANGE)
    .max(SCORE_MAX, SELF_ASSESSMENT_MESSAGES.SCORE_RANGE),
});

const assessmentTextSchema = z
  .string()
  .max(ASSESSMENT_TEXT_MAX_LENGTH, SELF_ASSESSMENT_MESSAGES.TEXT_TOO_LONG);

export const saveDraftSchema = z.object({
  achievements: assessmentTextSchema.optional(),
  challenges: assessmentTextSchema.optional(),
  ratings: z.array(ratingSchema).optional(),
});

export const evidenceParamsSchema = z.object({
  reviewId: z.uuid(),
  fileId: z.uuid(),
});
