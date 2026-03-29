import nodemailer from "nodemailer";

import type { AppConfig } from "../../app/config.js";

export type EmailService = {
  sendOrderConfirmation(input: {
    to: string;
    orderNumber: string;
    downloadCount: number;
  }): Promise<void>;
  sendPasswordReset(input: {
    to: string;
    resetUrl: string;
  }): Promise<void>;
};

export const createEmailService = (config: AppConfig): EmailService => {
  const transporter = nodemailer.createTransport({
    host: config.SMTP_HOST,
    port: config.SMTP_PORT,
    secure: config.SMTP_SECURE,
    auth: config.SMTP_USER
      ? {
          user: config.SMTP_USER,
          pass: config.SMTP_PASSWORD,
        }
      : undefined,
  });

  return {
    async sendOrderConfirmation(input) {
      await transporter.sendMail({
        from: config.SMTP_FROM,
        to: input.to,
        subject: `Order confirmation ${input.orderNumber}`,
        text: `Your order ${input.orderNumber} is confirmed. ${input.downloadCount} digital item(s) are available in your account.`,
      });
    },
    async sendPasswordReset(input) {
      await transporter.sendMail({
        from: config.SMTP_FROM,
        to: input.to,
        subject: "Reset your password",
        text: `Reset your password using this link: ${input.resetUrl}`,
      });
    },
  };
};
