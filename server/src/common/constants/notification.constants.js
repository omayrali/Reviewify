export const NOTIFICATION_TYPE = Object.freeze({
  REOPEN_REQUESTED: "REOPEN_REQUESTED",
  REOPEN_DECISION: "REOPEN_DECISION",
  GOALS_READY_FOR_VERIFICATION: "GOALS_READY_FOR_VERIFICATION",
});

export const NOTIFICATION_MESSAGES = Object.freeze({
  SENT: "Notification sent",
  FAILED: "Notification failed",
  NO_RECIPIENT: "Notification skipped: recipient not found",
});

export const OUTCOME_LABELS = Object.freeze({
  ACHIEVED: "Achieved",
  PARTIALLY_ACHIEVED: "Partially achieved",
  NOT_ACHIEVED: "Not achieved",
});

export const NOTIFICATION_EMAILS = Object.freeze({
  REOPEN_REQUESTED: ({ name, employeeName, reason }) => ({
    subject: "A self-assessment reopen was requested",
    html: `
      <p>Hi ${name},</p>
      <p>${employeeName} asked to reopen their self-assessment.</p>
      <p><strong>Reason:</strong> ${reason}</p>
      <p>Please approve or reject the request in Reviewify.</p>
    `,
  }),

  REOPEN_APPROVED: ({ name, newDeadline }) => ({
    subject: "Your reopen request was approved",
    html: `
      <p>Hi ${name},</p>
      <p>Your manager approved your reopen request.</p>
      <p>You can edit your self-assessment again until <strong>${newDeadline}</strong>.</p>
    `,
  }),

  REOPEN_REJECTED: ({ name }) => ({
    subject: "Your reopen request was rejected",
    html: `
      <p>Hi ${name},</p>
      <p>Your manager rejected your reopen request. Your self-assessment stays submitted.</p>
    `,
  }),

  GOALS_READY_FOR_VERIFICATION: ({ name, employeeName, goalTitle }) => ({
    subject: "A goal is ready for your verification",
    html: `
      <p>Hi ${name},</p>
      <p>${employeeName} marked every sub-goal of <strong>${goalTitle}</strong>.</p>
      <p>Please verify the outcomes in Reviewify.</p>
    `,
  }),

  SUBGOAL_MARKED: ({ name, subGoalTitle, outcome }) => ({
    subject: "Your manager verified a sub-goal",
    html: `
      <p>Hi ${name},</p>
      <p>Your manager marked <strong>${subGoalTitle}</strong> as <strong>${outcome}</strong>.</p>
    `,
  }),
});
