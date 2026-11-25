import { z } from "zod";
import {
  SCORE_MIN,
  SCORE_MAX,
  ASSESSMENT_TEXT_MAX_LENGTH,
} from "../../../common/constants/index.js";

export const pendingQuerySchema = z.object({
  cycleId: z.uuid().optional(),
});

export const reviewIdParamsSchema = z.object({
  reviewId: z.uuid(),
});

const ratingSchema = z.object({
  criterionId: z.uuid(),
  score: z.number().int().min(SCORE_MIN).max(SCORE_MAX),
});

export const submitReviewBodySchema = z.object({
  ratings: z.array(ratingSchema).min(1),
  overallRating: z.number().int().min(SCORE_MIN).max(SCORE_MAX),
  comments: z.string().max(ASSESSMENT_TEXT_MAX_LENGTH).optional(),
});