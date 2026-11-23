import axios from "axios";
import { MailtrapTransport } from "mailtrap";
import { createTransport } from "nodemailer";

import { EMAIL_MESSAGES, MAILTRAP_ACCOUNTS_URL, TEN_SECONDS } from "../constants/index.js";
import { InternalServerErrorException } from "../utils/errorHandler.util.js";
import { serverLogger } from "../utils/logger.util.js";

const createMailTransport = () => {
  return createTransport(
    MailtrapTransport({
      token: process.env.MAILTRAP_API_TOKEN,
      sandbox: true,
      sandboxId: Number(process.env.MAILTRAP_INBOX_ID),
    }),
  );
};

export class SmtpService {
  constructor() {
    this.transporter = createMailTransport();
  }

  async checkEmailService() {
    try {
      await axios.get(MAILTRAP_ACCOUNTS_URL, {
        headers: { "Api-Token": process.env.MAILTRAP_API_TOKEN },
        timeout: TEN_SECONDS,
      });

      serverLogger.info(EMAIL_MESSAGES.SERVICE_READY);
      return true;
    } catch (error) {
      serverLogger.error({ err: error }, EMAIL_MESSAGES.SERVICE_ERROR);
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
      serverLogger.info({ to, subject }, EMAIL_MESSAGES.SENT);
    } catch (error) {
      serverLogger.error({ err: error, to, subject }, EMAIL_MESSAGES.SEND_FAILED);
      throw new InternalServerErrorException(EMAIL_MESSAGES.SEND_FAILED, { cause: error });
    }
  }
}

export const smtpService = new SmtpService();
