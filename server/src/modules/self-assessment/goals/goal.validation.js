import { z } from "zod";

import {
  GOAL_DESCRIPTION_MAX_LENGTH,
  GOAL_MESSAGES,
  GOAL_STATUS,
  OUTCOME,
  GOAL_TITLE_MAX_LENGTH,
  GOAL_TITLE_MIN_LENGTH,
} from "../../../common/constants/index.js";
import { paginationQuerySchema } from "../../../common/utils/pagination.util.js";

export const goalIdParamsSchema = z.object({
  goalId: z.uuid(),
});

export const listGoalsQuerySchema = paginationQuerySchema.extend({
  reviewId: z.uuid(),
});

const titleSchema = z
  .string()
  .trim()
  .min(GOAL_TITLE_MIN_LENGTH, GOAL_MESSAGES.TITLE_LENGTH)
  .max(GOAL_TITLE_MAX_LENGTH, GOAL_MESSAGES.TITLE_LENGTH);

const descriptionSchema = z.string().trim().max(GOAL_DESCRIPTION_MAX_LENGTH, GOAL_MESSAGES.DESCRIPTION_TOO_LONG);

const dateSchema = z.iso.date(GOAL_MESSAGES.INVALID_DATE);

export const createGoalSchema = z.object({
  reviewId: z.uuid(),
  title: titleSchema,
  description: descriptionSchema.optional(),
  targetDate: dateSchema,
  subGoals: z.array(z.object({ title: titleSchema })).min(1, GOAL_MESSAGES.SUB_GOAL_REQUIRED),
});

export const updateGoalSchema = z
  .object({
    title: titleSchema.optional(),
    description: descriptionSchema.optional(),
    targetDate: dateSchema.optional(),
    status: z.enum(Object.values(GOAL_STATUS)).optional(),
  })
  .refine((body) => Object.keys(body).length > 0, { message: GOAL_MESSAGES.NOTHING_TO_UPDATE });

export const subGoalParamsSchema = z.object({
  goalId: z.uuid(),
  subGoalId: z.uuid(),
});

export const subGoalBodySchema = z.object({
  title: titleSchema,
});

export const employeeOutcomeSchema = z.object({
  employeeOutcome: z.enum(Object.values(OUTCOME)),
});

export const managerOutcomeSchema = z.object({
  managerOutcome: z.enum(Object.values(OUTCOME)),
  managerComment: z.string().trim().max(GOAL_DESCRIPTION_MAX_LENGTH, GOAL_MESSAGES.COMMENT_TOO_LONG).optional(),
});
