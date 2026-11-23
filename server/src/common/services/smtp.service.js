import { createTransport } from "nodemailer";

import { InternalServerErrorException } from "../utils/errorHandler.util.js";
import { serverLogger } from "../utils/logger.util.js";

const createSmtpTransport = () => {
  const auth = {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  };

  return createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    auth,
  });
};

export class SmtpService {
  constructor() {
    this.transporter = createSmtpTransport();
  }

  async checkSMTP() {
    try {
      await this.transporter.verify();
      serverLogger.info("SMTP service is ready");
      return true;
    } catch (error) {
      serverLogger.error({ err: error }, "SMTP service error");
      return false;
    }
  }

  async sendMail({ to, subject, html }) {
    try {
      await this.transporter.sendMail({
        from: process.env.MAIL_FROM,
        to,
        html,
        subject,
      });
      serverLogger.info({ to, subject }, "Email sent");
    } catch (error) {
      serverLogger.error({ err: error, to, subject }, "Failed to send email");
      throw new InternalServerErrorException("Failed to send email", { cause: error });
    }
  }
}

export const smtpService = new SmtpService();
