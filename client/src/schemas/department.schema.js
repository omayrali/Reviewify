import * as Yup from "yup";

import { DEPARTMENT_NAME_MAX_LENGTH, DEPARTMENT_NAME_MIN_LENGTH, DEPARTMENT_UI } from "@/constants";

const lengthMessage = DEPARTMENT_UI.NAME_LENGTH(DEPARTMENT_NAME_MIN_LENGTH, DEPARTMENT_NAME_MAX_LENGTH);

export const departmentSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required(DEPARTMENT_UI.NAME_REQUIRED)
    .min(DEPARTMENT_NAME_MIN_LENGTH, lengthMessage)
    .max(DEPARTMENT_NAME_MAX_LENGTH, lengthMessage),
});
