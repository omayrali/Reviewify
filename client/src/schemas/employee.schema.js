import * as Yup from "yup";

import {
  EMPLOYEE_NAME_MAX_LENGTH,
  EMPLOYEE_NAME_MIN_LENGTH,
  EMPLOYEE_PASSWORD_MIN_LENGTH,
  EMPLOYEE_UI,
  VALIDATION_MESSAGES,
} from "@/constants";

const nameLengthMessage = EMPLOYEE_UI.FULL_NAME_LENGTH(
  EMPLOYEE_NAME_MIN_LENGTH,
  EMPLOYEE_NAME_MAX_LENGTH,
);

export const employeeSchema = Yup.object({
  fullName: Yup.string()
    .trim()
    .required(EMPLOYEE_UI.FULL_NAME_REQUIRED)
    .min(EMPLOYEE_NAME_MIN_LENGTH, nameLengthMessage)
    .max(EMPLOYEE_NAME_MAX_LENGTH, nameLengthMessage),
  email: Yup.string()
    .trim()
    .required(VALIDATION_MESSAGES.EMAIL_REQUIRED)
    .email(VALIDATION_MESSAGES.EMAIL_INVALID),
  role: Yup.string().required(EMPLOYEE_UI.ROLE_REQUIRED),
});

export const createEmployeeSchema = employeeSchema.shape({
  password: Yup.string()
    .required(VALIDATION_MESSAGES.PASSWORD_REQUIRED)
    .min(
      EMPLOYEE_PASSWORD_MIN_LENGTH,
      EMPLOYEE_UI.PASSWORD_LENGTH(EMPLOYEE_PASSWORD_MIN_LENGTH),
    ),
});
