import { sendSelfAssessmentReminders } from "./reminder.service.js";

export const actions = {
  runDailyReminders: async () => sendSelfAssessmentReminders(),
};
