import nodemailer from "nodemailer";
import { env } from "../../config/env.js";

function getTransport() {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) return null;
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });
}

export async function sendAuthEmail({ to, subject, text, html }) {
  const transport = getTransport();
  if (!transport) {
    if (env.isProd) throw new Error("Email service is not configured. Add SMTP settings to the backend environment.");
    return { sent: false };
  }
  await transport.sendMail({
    from: env.SMTP_FROM || env.SMTP_USER,
    to, subject, text, html,
  });
  return { sent: true };
}
