import * as Yup from "yup";

import {
  CYCLE_NAME_MAX_LENGTH,
  CYCLE_NAME_MIN_LENGTH,
  CYCLE_UI,
} from "@/constants";

const nameLengthMessage = CYCLE_UI.NAME_LENGTH(
  CYCLE_NAME_MIN_LENGTH,
  CYCLE_NAME_MAX_LENGTH,
);

const managerDeadlineField = Yup.string()
  .required(CYCLE_UI.MANAGER_DEADLINE_REQUIRED)
  .test(
    "not-before-self-deadline",
    CYCLE_UI.MANAGER_DEADLINE_AFTER_SELF,
    function (value) {
      return value >= this.parent.selfAssessmentDeadline;
    },
  );

const endDateField = Yup.string()
  .required(CYCLE_UI.END_DATE_REQUIRED)
  .test(
    "not-before-manager-deadline",
    CYCLE_UI.END_DATE_AFTER_MANAGER,
    function (value) {
      return value >= this.parent.managerReviewDeadline;
    },
  );

export const cycleSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required(CYCLE_UI.NAME_REQUIRED)
    .min(CYCLE_NAME_MIN_LENGTH, nameLengthMessage)
    .max(CYCLE_NAME_MAX_LENGTH, nameLengthMessage),
  startDate: Yup.string().required(CYCLE_UI.START_DATE_REQUIRED),
  selfAssessmentDeadline: Yup.string()
    .required(CYCLE_UI.SELF_DEADLINE_REQUIRED)
    .test("after-start", CYCLE_UI.SELF_DEADLINE_AFTER_START, function (value) {
      return value > this.parent.startDate;
    }),
  managerReviewDeadline: managerDeadlineField,
  endDate: endDateField,
});

export const extendDeadlinesSchema = Yup.object({
  selfAssessmentDeadline: Yup.string().required(
    CYCLE_UI.SELF_DEADLINE_REQUIRED,
  ),
  managerReviewDeadline: managerDeadlineField,
  endDate: endDateField,
});
