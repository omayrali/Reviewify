import * as Yup from "yup";

import { REOPEN_REASON_MAX_LENGTH, REOPEN_REASON_MIN_LENGTH, REOPEN_VALIDATION_MESSAGES } from "@/constants";

const lengthMessage = REOPEN_VALIDATION_MESSAGES.REASON_LENGTH(REOPEN_REASON_MIN_LENGTH, REOPEN_REASON_MAX_LENGTH);

export const reopenRequestSchema = Yup.object({
  reason: Yup.string()
    .trim()
    .required(REOPEN_VALIDATION_MESSAGES.REASON_REQUIRED)
    .min(REOPEN_REASON_MIN_LENGTH, lengthMessage)
    .max(REOPEN_REASON_MAX_LENGTH, lengthMessage),
});
