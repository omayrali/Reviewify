import axios from "axios";

import {
  BREVO_HEALTH_URL,
  BREVO_SEND_EMAIL_URL,
  EMAIL_MESSAGES,
  TEN_SECONDS,
} from "../constants/index.js";
import { InternalServerErrorException } from "../utils/errorHandler.util.js";
import { serverLogger } from "../utils/logger.util.js";

const getHeaders = () => {
  return { "api-key": process.env.BREVO_API_KEY };
};



export class SmtpService {
  async checkEmailService() {
    try {
      await axios.get(BREVO_HEALTH_URL, {
        headers: getHeaders(),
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
      await axios.post(
        BREVO_SEND_EMAIL_URL,
        {
          sender: { name: process.env.MAIL_FROM_NAME, email: process.env.MAIL_FROM },
          to: [{ email: to }],
          subject,
          htmlContent: html,
        },
        { headers: getHeaders(), timeout: TEN_SECONDS },
      );

      serverLogger.info({ to: recipient, subject }, EMAIL_MESSAGES.SENT);
    } catch (error) {
      serverLogger.error({ err: error, to: recipient, subject }, EMAIL_MESSAGES.SEND_FAILED);
      throw new InternalServerErrorException(EMAIL_MESSAGES.SEND_FAILED, { cause: error });
    }
  }
}

export const smtpService = new SmtpService();
