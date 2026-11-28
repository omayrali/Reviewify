export const NOTIFICATION_TYPE = Object.freeze({
  REOPEN_REQUESTED: "REOPEN_REQUESTED",
  REOPEN_DECISION: "REOPEN_DECISION",
  GOALS_READY_FOR_VERIFICATION: "GOALS_READY_FOR_VERIFICATION",
  ACCOUNT_CREATED: "ACCOUNT_CREATED",
  SELF_REMINDER: "SELF_REMINDER",
});

export const REMINDER_DAYS_BEFORE_DEADLINE = 2;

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

  ACCOUNT_CREATED: ({ name, password }) => ({
    subject: "Your Reviewify account is ready",
    html: `
      <p>Hi ${name},</p>
      <p>Your Reviewify account has been created.</p>
      <p>Sign in with your email address to get started.</p>
      <p>Your temporary password is: <strong>${password}</strong></p>
    `,
  }),

  CYCLE_ACTIVATED_EMPLOYEE: ({ name, cycleName, selfAssessmentDeadline }) => ({
    subject: "Your review has started",
    html: `
      <p>Hi ${name},</p>
      <p>The <strong>${cycleName}</strong> review cycle has started.</p>
      <p>Please submit your self-assessment by <strong>${selfAssessmentDeadline}</strong>.</p>
    `,
  }),

  CYCLE_ACTIVATED_MANAGER: ({
    name,
    cycleName,
    reviewCount,
    managerReviewDeadline,
  }) => ({
    subject: "You have reviews to complete",
    html: `
      <p>Hi ${name},</p>
      <p>The <strong>${cycleName}</strong> review cycle has started.</p>
      <p>You have <strong>${reviewCount}</strong> reviews to complete by <strong>${managerReviewDeadline}</strong>.</p>
    `,
  }),

  CYCLE_DEADLINES_EXTENDED: ({
    name,
    cycleName,
    selfAssessmentDeadline,
    managerReviewDeadline,
    endDate,
  }) => ({
    subject: "Review cycle deadlines changed",
    html: `
      <p>Hi ${name},</p>
      <p>The deadlines of the <strong>${cycleName}</strong> review cycle changed.</p>
      <p><strong>Self-assessment:</strong> ${selfAssessmentDeadline}</p>
      <p><strong>Manager review:</strong> ${managerReviewDeadline}</p>
      <p><strong>Cycle end:</strong> ${endDate}</p>
    `,
  }),

  CYCLE_CLOSED: ({ name, cycleName }) => ({
    subject: "The review cycle has closed",
    html: `
      <p>Hi ${name},</p>
      <p>The <strong>${cycleName}</strong> review cycle has closed. Its results are now final.</p>
    `,
  }),

  ACCOUNT_DEACTIVATED: ({ name }) => ({
    subject: "Your Reviewify account was deactivated",
    html: `
      <p>Hi ${name},</p>
      <p>Your Reviewify account has been deactivated, you can no longer sign in.</p>
      <p>Please contact HR if you think this is a mistake.</p>
    `,
  }),

  ACCOUNT_REACTIVATED: ({ name }) => ({
    subject: "Your Reviewify account was reactivated",
    html: `
      <p>Hi ${name},</p>
      <p>Your Reviewify account is active again.</p>
      <p>Sign in with your email address to continue.</p>
    `,
  }),

  SELF_REMINDER: ({ name, cycleName, deadline }) => ({
    subject: "Your self-assessment is due soon",
    html: `
      <p>Hi ${name},</p>
      <p>Your self-assessment for <strong>${cycleName}</strong> is due on <strong>${deadline}</strong>.</p>
      <p>Please submit it in Reviewify before the deadline.</p>
    `,
  }),
});
