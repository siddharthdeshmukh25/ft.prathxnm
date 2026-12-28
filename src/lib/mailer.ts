import "server-only";
import nodemailer from "nodemailer";
import { getEmailRuntimeConfig, type EmailRuntimeConfig } from "./config";
import { isDbConfigured } from "./db";
import { EmailLog } from "@/models";

export type MailAttachment = { filename: string; content: Buffer };
export type MailOptions = {
  to: string;
  subject: string;
  html: string;
  attachments?: MailAttachment[];
};

/** Builds a Nodemailer transport from the admin email settings (Gmail App Password or custom SMTP). */
export async function createTransport(cfg?: EmailRuntimeConfig) {
  const config = cfg === undefined ? await getEmailRuntimeConfig() : cfg;
  if (!config) return null;

  if (config.provider === "gmail") {
    if (!config.gmailUser || !config.gmailAppPass) return null;
    return nodemailer.createTransport({
      service: "gmail",
      auth: { user: config.gmailUser, pass: config.gmailAppPass },
    });
  }

  if (!config.smtpHost || !config.smtpUser || !config.smtpPass) return null;
  return nodemailer.createTransport({
    host: config.smtpHost,
    port: config.smtpPort || 587,
    secure: Boolean(config.smtpSecure),
    auth: { user: config.smtpUser, pass: config.smtpPass },
  });
}

function fromHeader(config: EmailRuntimeConfig) {
  if (!config) return undefined;
  const email = config.fromEmail || config.gmailUser || config.smtpUser;
  if (!email) return undefined;
  return config.fromName ? `${config.fromName} <${email}>` : email;
}

export async function sendMail(options: MailOptions) {
  const config = await getEmailRuntimeConfig();
  const transport = await createTransport(config);
  if (!transport) {
    return { sent: false, error: "Email is not configured. Add Gmail App Password or SMTP details in Admin > Email Settings." };
  }
  try {
    await transport.sendMail({ from: fromHeader(config), ...options });
    return { sent: true, error: "" };
  } catch (err) {
    return { sent: false, error: err instanceof Error ? err.message : "Send failed" };
  }
}

/** Sends a mail and logs the result in the EmailLog collection for delivery audit. */
export async function sendAndLog(
  options: MailOptions & { kind: "order" | "manual" | "support" | "test"; orderId?: string; resourceTitle?: string }
) {
  const { kind, orderId, resourceTitle, ...mail } = options;
  const result = await sendMail(mail);
  if (isDbConfigured()) {
    try {
      const { connectDb } = await import("./db");
      await connectDb();
      await EmailLog.create({
        to: mail.to,
        subject: mail.subject,
        kind,
        status: result.sent ? "sent" : "failed",
        error: result.error || "",
        orderId: orderId || "",
        resourceTitle: resourceTitle || "",
      });
    } catch (err) {
      console.error("[mailer] could not write EmailLog:", err);
    }
  }
  return result;
}
