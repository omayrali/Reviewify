
import { z } from "zod";

export const completionQuerySchema = z.object({
  cycleId: z.uuid().optional(),
});

export const lateQuerySchema = z.object({
  cycleId: z.uuid().optional(),
  departmentId: z.uuid().optional(),
  stage: z.enum(["self", "manager"]).optional(),
});

export const historyParamsSchema = z.object({
  employeeId: z.uuid(),
});
