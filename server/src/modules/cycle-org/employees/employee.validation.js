import { z } from "zod";

import {
  EMPLOYEE_MESSAGES,
  EMPLOYEE_NAME_MAX_LENGTH,
  EMPLOYEE_NAME_MIN_LENGTH,
  PASSWORD_MIN_LENGTH,
  ROLES,
} from "../../../common/constants/index.js";
import { paginationQuerySchema } from "../../../common/utils/pagination.util.js";

export const employeeIdParamsSchema = z.object({
  employeeId: z.uuid(),
});

const fullNameSchema = z
  .string()
  .trim()
  .min(EMPLOYEE_NAME_MIN_LENGTH, EMPLOYEE_MESSAGES.NAME_LENGTH)
  .max(EMPLOYEE_NAME_MAX_LENGTH, EMPLOYEE_MESSAGES.NAME_LENGTH);

const emailSchema = z.email().toLowerCase();

const roleSchema = z.enum(Object.values(ROLES));

export const listEmployeesQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().optional(),
  departmentId: z.uuid().optional(),
  role: roleSchema.optional(),
  managerId: z.uuid().optional(),
  isActive: z.stringbool().optional(),
});

export const listMyTeamQuerySchema = paginationQuerySchema;

export const createEmployeeSchema = z.object({
  fullName: fullNameSchema,
  email: emailSchema,
  password: z.string().min(PASSWORD_MIN_LENGTH, EMPLOYEE_MESSAGES.PASSWORD_TOO_SHORT),
  role: roleSchema,
  departmentId: z.uuid().optional(),
  managerId: z.uuid().optional(),
});

export const updateEmployeeSchema = z
  .object({
    fullName: fullNameSchema.optional(),
    email: emailSchema.optional(),
    role: roleSchema.optional(),
    departmentId: z.uuid().optional(),
    managerId: z.uuid().nullable().optional(),
  })
  .refine((body) => Object.keys(body).length > 0, { message: EMPLOYEE_MESSAGES.NOTHING_TO_UPDATE });
