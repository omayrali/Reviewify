import { z } from "zod";

import {
  CRITERION_MESSAGES,
  CRITERION_NAME_MAX_LENGTH,
  CRITERION_NAME_MIN_LENGTH,
} from "../../../common/constants/index.js";
import { paginationQuerySchema } from "../../../common/utils/pagination.util.js";

export const criterionIdParamsSchema = z.object({
  criterionId: z.uuid(),
});

export const listCriteriaQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().optional(),
});

const nameSchema = z
  .string()
  .trim()
  .min(CRITERION_NAME_MIN_LENGTH, CRITERION_MESSAGES.NAME_LENGTH)
  .max(CRITERION_NAME_MAX_LENGTH, CRITERION_MESSAGES.NAME_LENGTH);

export const createCriterionSchema = z.object({
  name: nameSchema,
});

export const updateCriterionSchema = createCriterionSchema;
