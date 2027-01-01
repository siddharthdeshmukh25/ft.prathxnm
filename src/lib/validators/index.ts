import { z } from "zod";

export const checkoutSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  gender: z.enum(["male", "female", "other"]),
  phone: z.string().trim().regex(/^[0-9+\-\s]{7,15}$/).or(z.literal("")).optional().default(""),
  pinCode: z.string().trim().regex(/^[0-9A-Za-z\-\s]{3,10}$/),
  currency: z.enum(["INR", "USD"]),
  gateway: z.enum(["razorpay", "paypal"]).optional(),
  resourceId: z.string().min(1),
  honeypot: z.string().max(0).optional(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  age: z.coerce.number().int().min(10).max(100),
  message: z.string().trim().min(5).max(2000),
  type: z.enum(["contact", "support"]).optional(),
  orderId: z.string().trim().max(40).optional(),
  issueType: z.string().trim().max(80).optional(),
  honeypot: z.string().max(0).optional(),
  turnstileToken: z.string().max(4000).optional(),
});

export const subscribeSchema = z.object({
  email: z.string().trim().email(),
  sourcePage: z.string().max(200).optional(),
  honeypot: z.string().max(0).optional(),
  turnstileToken: z.string().max(4000).optional(),
});

export const resourceImageSchema = z.object({
  url: z.string().trim().url(),
  publicId: z.string().trim().max(300).optional().default(""),
});

export const resourceSchema = z.object({
  title: z.string().trim().min(3).max(120),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/, "Slug can use only lowercase letters, numbers and dashes"),
  category: z.string().trim().min(2).max(40).default("Resource"),
  description: z.string().trim().min(20).max(1000, "Description can be at most 1,000 characters"),
  images: z.array(resourceImageSchema).max(5, "Up to 5 images are allowed"),
  priceINR: z.coerce.number().positive().max(1_000_000),
  priceUSD: z.coerce.number().positive().max(100_000),
  deliveryUrl: z.string().trim().url("Enter a valid delivery link"),
  deliveryInstructions: z.string().trim().max(500).optional().default(""),
  isActive: z.boolean().default(true),
});

const wordCount = (v: string) => v.trim().split(/\s+/).filter(Boolean).length;

export const profileSchema = z.object({
  brandName: z.string().trim().min(2).max(80),
  tagline: z.string().trim().max(200).default(""),
  logoUrl: z.string().trim().url().or(z.literal("")).default(""),
  faviconUrl: z.string().trim().url().or(z.literal("")).default(""),
  ogImageUrl: z.string().trim().url().or(z.literal("")).default(""),
  heroHeadline: z.string().trim().max(160).default(""),
  heroSubtext: z.string().trim().max(400).default(""),
  aboutTitle: z.string().trim().max(120).default("About the Creator"),
  aboutContent: z
    .string()
    .trim()
    .refine((v) => wordCount(v) >= 400, {
      message: "About section must have at least 400 words",
    }),
  aboutImageUrl: z.string().trim().url().or(z.literal("")).default(""),
  supportEmail: z.string().trim().email().or(z.literal("")).default(""),
  turnstileSiteKey: z.string().trim().max(200).default(""),
  turnstileSecret: z.string().trim().max(300).optional(),
  phone: z.string().trim().max(30).default(""),
  address: z.string().trim().max(300).default(""),
  socials: z
    .object({
      instagram: z.string().trim().url().or(z.literal("")).default(""),
      youtube: z.string().trim().url().or(z.literal("")).default(""),
      twitter: z.string().trim().url().or(z.literal("")).default(""),
      linkedin: z.string().trim().url().or(z.literal("")).default(""),
      github: z.string().trim().url().or(z.literal("")).default(""),
      telegram: z.string().trim().url().or(z.literal("")).default(""),
    })
    .default({}),
});

export const paymentSettingsSchema = z.object({
  razorpay: z.object({
    enabled: z.boolean().default(false),
    mode: z.enum(["test", "live"]).default("live"),
    keyId: z.string().trim().max(120).default(""),
    keySecret: z.string().trim().max(300).optional(),
    webhookSecret: z.string().trim().max(300).optional(),
    allowInternational: z.boolean().default(false),
  }),
  paypal: z.object({
    enabled: z.boolean().default(false),
    mode: z.enum(["sandbox", "live"]).default("live"),
    clientId: z.string().trim().max(300).default(""),
    clientSecret: z.string().trim().max(300).optional(),
    webhookId: z.string().trim().max(200).default(""),
  }),
  routingMode: z.enum(["split", "razorpay_all", "dual"]).default("split"),
});

export const emailSettingsSchema = z.object({
  provider: z.enum(["gmail", "smtp"]).default("gmail"),
  gmailUser: z.string().trim().max(200).default(""),
  gmailAppPass: z.string().trim().max(200).optional(),
  smtpHost: z.string().trim().max(200).default(""),
  smtpPort: z.coerce.number().int().min(1).max(65535).default(587),
  smtpSecure: z.boolean().default(false),
  smtpUser: z.string().trim().max(200).default(""),
  smtpPass: z.string().trim().max(300).optional(),
  fromName: z.string().trim().max(120).default(""),
  fromEmail: z.string().trim().email().or(z.literal("")).default(""),
});

export const manualSendSchema = z.object({
  resourceId: z.string().min(1),
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  note: z.string().trim().max(1000).optional().default(""),
  attachInvoice: z.boolean().default(true),
});

export const inquiryUpdateSchema = z.object({
  status: z.enum(["new", "open", "ticket_open", "in_progress", "resolved"]).optional(),
  adminNote: z.string().trim().max(2000).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6).max(200),
});
