import {
  ASSESSMENT_STATUS,
  CYCLE_STATUS,
  NOTIFICATION_EMAILS,
  NOTIFICATION_TYPE,
  ONE_DAY,
  REMINDER_DAYS_BEFORE_DEADLINE,
} from "../../common/constants/index.js";
import { prisma } from "../../common/database/prisma.js";
import { startOfTodayUtc } from "../../common/utils/date.util.js";
import { notify } from "./notification.service.js";

const isDeadlineSoon = (deadline) => {
  const today = startOfTodayUtc();
  const lastReminderDay = new Date(today.getTime() + REMINDER_DAYS_BEFORE_DEADLINE * ONE_DAY);

  return deadline >= today && deadline <= lastReminderDay;
};

const wasRemindedToday = async (employeeId) => {
  const count = await prisma.notification.count({
    where: {
      recipientId: employeeId,
      type: NOTIFICATION_TYPE.SELF_REMINDER,
      sentAt: { gte: startOfTodayUtc() },
    },
  });

  return count > 0;
};

const findUnsubmittedReviews = (cycleId) => {
  return prisma.review.findMany({
    where: {
      cycleId,
      OR: [{ selfAssessment: null }, { selfAssessment: { status: ASSESSMENT_STATUS.DRAFT } }],
    },
    select: { id: true, employeeId: true },
  });
};

export const sendSelfAssessmentReminders = async () => {
  const cycle = await prisma.cycle.findFirst({ where: { status: CYCLE_STATUS.ACTIVE } });

  if (!cycle || !isDeadlineSoon(cycle.selfAssessmentDeadline)) {
    return { remindedCount: 0 };
  }

  const reviews = await findUnsubmittedReviews(cycle.id);
  let remindedCount = 0;

  for (const review of reviews) {
    const alreadyReminded = await wasRemindedToday(review.employeeId);

    if (alreadyReminded) {
      continue;
    }

    await notify({
      recipientId: review.employeeId,
      reviewId: review.id,
      type: NOTIFICATION_TYPE.SELF_REMINDER,
      email: NOTIFICATION_EMAILS.SELF_REMINDER,
      data: {
        cycleName: cycle.name,
        deadline: cycle.selfAssessmentDeadline.toDateString(),
      },
    });

    remindedCount += 1;
  }

  return { remindedCount };
};
