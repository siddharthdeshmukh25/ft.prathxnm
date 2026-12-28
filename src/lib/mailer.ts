import "server-only";
import nodemailer from "nodemailer";

export type MailOptions = { to: string; subject: string; html: string; attachments?: { filename: string; content: Buffer }[] };

// Uses env SMTP for now. In Phase 4 this reads decrypted config from the email_configs collection.
export function createTransport() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;
  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user, pass },
  });
}

export async function sendMail(options: MailOptions) {
  const transport = createTransport();
  if (!transport) {
    return { sent: false, error: "SMTP not configured" };
  }
  try {
    await transport.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      ...options,
    });
    return { sent: true };
  } catch (err) {
    return { sent: false, error: err instanceof Error ? err.message : "Send failed" };
  }
}
