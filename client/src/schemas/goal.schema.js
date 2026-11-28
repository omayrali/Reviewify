import * as Yup from "yup";

import {
  GOAL_DESCRIPTION_MAX_LENGTH,
  GOAL_TITLE_MAX_LENGTH,
  GOAL_TITLE_MIN_LENGTH,
  GOAL_VERIFICATION_MESSAGES,
} from "@/constants";

const titleLengthMessage = GOAL_VERIFICATION_MESSAGES.TITLE_LENGTH(GOAL_TITLE_MIN_LENGTH, GOAL_TITLE_MAX_LENGTH);

const titleSchema = Yup.string()
  .trim()
  .required(GOAL_VERIFICATION_MESSAGES.TITLE_REQUIRED)
  .min(GOAL_TITLE_MIN_LENGTH, titleLengthMessage)
  .max(GOAL_TITLE_MAX_LENGTH, titleLengthMessage);

export const goalSchema = Yup.object({
  title: titleSchema,
  description: Yup.string().max(
    GOAL_DESCRIPTION_MAX_LENGTH,
    GOAL_VERIFICATION_MESSAGES.DESCRIPTION_TOO_LONG(GOAL_DESCRIPTION_MAX_LENGTH),
  ),
  targetDate: Yup.string().required(GOAL_VERIFICATION_MESSAGES.TARGET_DATE_REQUIRED),
});

export const createGoalSchema = goalSchema.shape({
  subGoals: Yup.array().of(titleSchema).min(1, GOAL_VERIFICATION_MESSAGES.SUB_GOAL_REQUIRED),
});

export const subGoalSchema = Yup.object({
  title: titleSchema,
});
