import { createTransport } from "nodemailer";

import { EMAIL_MESSAGES, TEN_SECONDS } from "../constants/index.js";
import { InternalServerErrorException } from "../utils/errorHandler.util.js";
import { serverLogger } from "../utils/logger.util.js";

const createMailTransport = () => {
  return createTransport({
    service: "gmail",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    connectionTimeout: TEN_SECONDS,
  });
};

export class SmtpService {
  constructor() {
    this.transporter = createMailTransport();
  }

  async checkEmailService() {
    try {
      await this.transporter.verify();
      serverLogger.info(EMAIL_MESSAGES.SERVICE_READY);
      return true;
    } catch (error) {
      serverLogger.error({ reason: error.message }, EMAIL_MESSAGES.SERVICE_ERROR);
      return false;
    }
  }

  async sendMail({ to, subject, html }) {
    try {
      await this.transporter.sendMail({
        from: { name: process.env.MAIL_FROM_NAME, address: process.env.SMTP_USER },
        to,
        subject,
        html,
      });

      serverLogger.info({ to, subject }, EMAIL_MESSAGES.SENT);
    } catch (error) {
      serverLogger.error({ to, subject, reason: error.message }, EMAIL_MESSAGES.SEND_FAILED);
      throw new InternalServerErrorException(EMAIL_MESSAGES.SEND_FAILED, { cause: error });
    }
  }
}

export const smtpService = new SmtpService();
