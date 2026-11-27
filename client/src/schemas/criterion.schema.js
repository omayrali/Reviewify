import * as Yup from "yup";

import {
  CRITERION_NAME_MAX_LENGTH,
  CRITERION_NAME_MIN_LENGTH,
  CRITERION_UI,
} from "@/constants";

const lengthMessage = CRITERION_UI.NAME_LENGTH(
  CRITERION_NAME_MIN_LENGTH,
  CRITERION_NAME_MAX_LENGTH,
);

export const criterionSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required(CRITERION_UI.NAME_REQUIRED)
    .min(CRITERION_NAME_MIN_LENGTH, lengthMessage)
    .max(CRITERION_NAME_MAX_LENGTH, lengthMessage),
});
