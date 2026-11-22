import "server-only";
import nodemailer from "nodemailer";

/**
 * Sends transactional email (purchase confirmations, moderation notices, report
 * receipts) over SMTP. Configure with SMTP_HOST, SMTP_PORT (default 465),
 * SMTP_USER, SMTP_PASS and optionally MAIL_FROM. Without those the functions
 * here do nothing and report `false`, so the app works the same without email.
 * Nothing in here ever throws: an email problem must never break a purchase.
 */
function createTransport() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;

  const port = Number(process.env.SMTP_PORT ?? 465);
  return nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } });
}

export const emailConfigured = (): boolean => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

export async function sendEmail({ to, subject, text }: { to: string; subject: string; text: string }): Promise<boolean> {
  const transport = createTransport();
  if (!transport) {
    console.warn(`Email not configured (SMTP_HOST/SMTP_USER/SMTP_PASS): skipped "${subject}"`);
    return false;
  }

  try {
    await transport.sendMail({
      from: process.env.MAIL_FROM ?? `kvelpo <${process.env.SMTP_USER}>`,
      to,
      subject,
      text,
    });
    return true;
  } catch (error) {
    console.error(`Failed to send email "${subject}":`, error);
    return false;
  }
}
