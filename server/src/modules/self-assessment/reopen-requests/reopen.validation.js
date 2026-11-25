import { z } from "zod";

import {
  REOPEN_MESSAGES,
  REOPEN_REASON_MAX_LENGTH,
  REOPEN_REASON_MIN_LENGTH,
  REOPEN_STATUS,
} from "../../../common/constants/index.js";
import { paginationQuerySchema } from "../../../common/utils/pagination.util.js";

export const createReopenRequestSchema = z.object({
  reviewId: z.uuid(),
  reason: z
    .string()
    .trim()
    .min(REOPEN_REASON_MIN_LENGTH, REOPEN_MESSAGES.REASON_LENGTH)
    .max(REOPEN_REASON_MAX_LENGTH, REOPEN_MESSAGES.REASON_LENGTH),
});

export const listReopenRequestsQuerySchema = paginationQuerySchema.extend({
  status: z.enum(Object.values(REOPEN_STATUS)).optional(),
  reviewId: z.uuid().optional(),
});
