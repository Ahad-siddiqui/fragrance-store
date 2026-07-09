// Nodemailer transport — swap the transport config here to move to a
// transactional provider (SES/Resend/SendGrid via SMTP) without touching callers.
import nodemailer from 'nodemailer';
import { env } from './env';
import { logger } from '../utils/logger';

const transporter = nodemailer.createTransport({
  host: env.smtp.host,
  port: env.smtp.port,
  secure: env.smtp.port === 465,
  auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
});

export async function sendMail(to: string, subject: string, html: string) {
  if (!env.smtp.host) {
    // No SMTP configured (local dev) — log instead of failing the request.
    logger.warn(`SMTP not configured; skipping email to ${to} — subject: ${subject}`);
    return;
  }
  await transporter.sendMail({ from: env.smtp.from, to, subject, html });
}
