import { createTransport } from "nodemailer";

import { EMAIL_MESSAGES, ONE_MINUTE, THIRTY_SECONDS } from "../constants/index.js";
import { emailLogoAttachment, wrapEmail } from "../utils/email.util.js";
import { InternalServerErrorException } from "../utils/errorHandler.util.js";
import { serverLogger } from "../utils/logger.util.js";

const createMailTransport = () => {
  return createTransport({
    service: "gmail",
    pool: true,
    maxConnections: 1,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    connectionTimeout: THIRTY_SECONDS,
    greetingTimeout: THIRTY_SECONDS,
    socketTimeout: ONE_MINUTE,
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
        html: wrapEmail(html),
        attachments: [emailLogoAttachment],
      });

      serverLogger.info({ to, subject }, EMAIL_MESSAGES.SENT);
    } catch (error) {
      serverLogger.error({ to, subject, reason: error.message }, EMAIL_MESSAGES.SEND_FAILED);
      throw new InternalServerErrorException(EMAIL_MESSAGES.SEND_FAILED, { cause: error });
    }
  }
}

export const smtpService = new SmtpService();
