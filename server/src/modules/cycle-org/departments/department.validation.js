import { z } from "zod";

import {
  DEPARTMENT_MESSAGES,
  DEPARTMENT_NAME_MAX_LENGTH,
  DEPARTMENT_NAME_MIN_LENGTH,
} from "../../../common/constants/index.js";
import { paginationQuerySchema } from "../../../common/utils/pagination.util.js";

export const departmentIdParamsSchema = z.object({
  departmentId: z.uuid(),
});

export const listDepartmentsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().optional(),
});

const nameSchema = z
  .string()
  .trim()
  .min(DEPARTMENT_NAME_MIN_LENGTH, DEPARTMENT_MESSAGES.NAME_LENGTH)
  .max(DEPARTMENT_NAME_MAX_LENGTH, DEPARTMENT_MESSAGES.NAME_LENGTH);

export const createDepartmentSchema = z.object({
  name: nameSchema,
});

export const updateDepartmentSchema = createDepartmentSchema;
