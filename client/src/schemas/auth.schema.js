import * as Yup from "yup";

import { VALIDATION_MESSAGES } from "@/constants";

export const loginSchema = Yup.object({
  email: Yup.string()
    .trim()
    .email(VALIDATION_MESSAGES.EMAIL_INVALID)
    .required(VALIDATION_MESSAGES.EMAIL_REQUIRED),
  password: Yup.string().required(VALIDATION_MESSAGES.PASSWORD_REQUIRED),
});
