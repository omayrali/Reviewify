import * as Yup from "yup";

import { PASSWORD_MIN_LENGTH, VALIDATION_MESSAGES } from "@/constants";

export const loginSchema = Yup.object({
  email: Yup.string()
    .trim()
    .email(VALIDATION_MESSAGES.EMAIL_INVALID)
    .required(VALIDATION_MESSAGES.EMAIL_REQUIRED),
  password: Yup.string().required(VALIDATION_MESSAGES.PASSWORD_REQUIRED),
});

export const changePasswordSchema = Yup.object({
  currentPassword: Yup.string().required(VALIDATION_MESSAGES.PASSWORD_REQUIRED),
  newPassword: Yup.string()
    .required(VALIDATION_MESSAGES.NEW_PASSWORD_REQUIRED)
    .min(PASSWORD_MIN_LENGTH, VALIDATION_MESSAGES.NEW_PASSWORD_TOO_SHORT(PASSWORD_MIN_LENGTH))
    .notOneOf([Yup.ref("currentPassword")], VALIDATION_MESSAGES.NEW_PASSWORD_SAME),
  confirmPassword: Yup.string()
    .required(VALIDATION_MESSAGES.CONFIRM_PASSWORD_REQUIRED)
    .oneOf([Yup.ref("newPassword")], VALIDATION_MESSAGES.PASSWORDS_DONT_MATCH),
});
