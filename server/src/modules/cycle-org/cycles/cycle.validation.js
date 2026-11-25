import { z } from "zod";

import {
  CYCLE_MESSAGES,
  CYCLE_NAME_MAX_LENGTH,
  CYCLE_NAME_MIN_LENGTH,
  CYCLE_STATUS,
} from "../../../common/constants/index.js";
import { paginationQuerySchema } from "../../../common/utils/pagination.util.js";

export const cycleIdParamsSchema = z.object({
  cycleId: z.uuid(),
});

export const listCyclesQuerySchema = paginationQuerySchema.extend({
  status: z.enum(Object.values(CYCLE_STATUS)).optional(),
  search: z.string().trim().optional(),
});

const nameSchema = z
  .string()
  .trim()
  .min(CYCLE_NAME_MIN_LENGTH, CYCLE_MESSAGES.NAME_LENGTH)
  .max(CYCLE_NAME_MAX_LENGTH, CYCLE_MESSAGES.NAME_LENGTH);

const dateSchema = z.iso.date(CYCLE_MESSAGES.INVALID_DATE);

const hasNoDuplicates = (ids) => new Set(ids).size === ids.length;

const departmentIdsSchema = z
  .array(z.uuid())
  .refine(hasNoDuplicates, { message: CYCLE_MESSAGES.DUPLICATE_DEPARTMENTS });

const criterionIdsSchema = z
  .array(z.uuid())
  .refine(hasNoDuplicates, { message: CYCLE_MESSAGES.DUPLICATE_CRITERIA });

export const createCycleSchema = z.object({
  name: nameSchema,
  startDate: dateSchema,
  endDate: dateSchema,
  selfAssessmentDeadline: dateSchema,
  managerReviewDeadline: dateSchema,
  departmentIds: departmentIdsSchema.default([]),
  criterionIds: criterionIdsSchema.default([]),
});

export const updateCycleSchema = z
  .object({
    name: nameSchema.optional(),
    startDate: dateSchema.optional(),
    endDate: dateSchema.optional(),
    selfAssessmentDeadline: dateSchema.optional(),
    managerReviewDeadline: dateSchema.optional(),
    departmentIds: departmentIdsSchema.optional(),
    criterionIds: criterionIdsSchema.optional(),
  })
  .refine((body) => Object.keys(body).length > 0, { message: CYCLE_MESSAGES.NOTHING_TO_UPDATE });

export const extendDeadlinesSchema = z
  .object({
    selfAssessmentDeadline: dateSchema.optional(),
    managerReviewDeadline: dateSchema.optional(),
    endDate: dateSchema.optional(),
  })
  .refine((body) => Object.keys(body).length > 0, { message: CYCLE_MESSAGES.NOTHING_TO_UPDATE });
