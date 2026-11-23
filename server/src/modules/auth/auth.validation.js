import { z } from "zod";

import { AUTH_MESSAGES, PASSWORD_MIN_LENGTH } from "../../common/constants/index.js";

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1, AUTH_MESSAGES.PASSWORD_REQUIRED),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, AUTH_MESSAGES.CURRENT_PASSWORD_REQUIRED),
  newPassword: z.string().min(PASSWORD_MIN_LENGTH, AUTH_MESSAGES.NEW_PASSWORD_TOO_SHORT),
});
