import { NOTIFICATION_MESSAGES } from "../../common/constants/index.js";
import { prisma } from "../../common/database/prisma.js";
import { smtpService } from "../../common/services/smtp.service.js";
import { serverLogger } from "../../common/utils/logger.util.js";

const findEmployee = (employeeId) => {
  return prisma.employee.findUnique({
    where: { id: employeeId },
    select: { email: true, fullName: true },
  });
};

export const getEmployeeName = async (employeeId) => {
  const employee = await findEmployee(employeeId);
  return employee?.fullName ?? "";
};

export const notify = async ({ recipientId, reviewId, type, email, data = {} }) => {
  try {
    const recipient = await findEmployee(recipientId);

    if (!recipient) {
      serverLogger.warn({ recipientId, reviewId }, NOTIFICATION_MESSAGES.NO_RECIPIENT);
      return;
    }

    const emailValues = { name: recipient.fullName, ...data };
    const { subject, html } = email(emailValues);

    await smtpService.sendMail({ to: recipient.email, subject, html });

    if (type) {
      await prisma.notification.create({
        data: { recipientId, reviewId, type },
      });
    }

    serverLogger.info({ recipientId, reviewId, subject }, NOTIFICATION_MESSAGES.SENT);
  } catch (error) {
    serverLogger.error({ err: error, recipientId, reviewId }, NOTIFICATION_MESSAGES.FAILED);
  }
};
