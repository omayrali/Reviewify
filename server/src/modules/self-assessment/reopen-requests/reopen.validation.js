import { z } from "zod";

import {
  REOPEN_MESSAGES,
  REOPEN_REASON_MAX_LENGTH,
  REOPEN_REASON_MIN_LENGTH,
} from "../../../common/constants/index.js";

export const createReopenRequestSchema = z.object({
  reviewId: z.uuid(),
  reason: z
    .string()
    .trim()
    .min(REOPEN_REASON_MIN_LENGTH, REOPEN_MESSAGES.REASON_LENGTH)
    .max(REOPEN_REASON_MAX_LENGTH, REOPEN_MESSAGES.REASON_LENGTH),
});
