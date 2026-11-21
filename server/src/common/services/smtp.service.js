import { createTransport } from "nodemailer";

export class SmtpService {
  constructor() {
    this.transporter = createTransport({
      port: Number(process.env.SMTP_PORT),
      service: process.env.SMTP_SERVICE,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async checkSMTP() {
    try {
      await this.transporter.verify();
      console.log("SMTP service is ready");
    } catch (error) {
      console.log(`SMTP Service Error: ${error}`);
    }
  }

  async sendMail({ to, subject, html }) {
    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_USER,
        to,
        html,
        subject,
      });
      console.log(`Email sent successfully to ${to} with subject: ${subject}`);
    } catch (error) {
      console.log(`SMTP Error: ${error}`);
    }
  }
}

export const smtpService = new SmtpService();
