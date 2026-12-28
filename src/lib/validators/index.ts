import { z } from "zod";

export const checkoutSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  gender: z.enum(["male", "female", "other"]),
  phone: z.string().trim().regex(/^[0-9+\-\s]{7,15}$/),
  pinCode: z.string().trim().regex(/^[0-9A-Za-z\-\s]{3,10}$/),
  currency: z.enum(["INR", "USD"]),
  resourceId: z.string().min(1),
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
});

export const subscribeSchema = z.object({
  email: z.string().trim().email(),
  sourcePage: z.string().max(200).optional(),
  honeypot: z.string().max(0).optional(),
});

export const resourceSchema = z.object({
  title: z.string().trim().min(3).max(120),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/),
  description: z.string().trim().min(20).max(1000),
  images: z.array(z.string().url()).max(5),
  priceINR: z.coerce.number().positive(),
  priceUSD: z.coerce.number().positive(),
  deliveryUrl: z.string().trim().url(),
  deliveryInstructions: z.string().trim().max(500).optional(),
  isActive: z.boolean().default(true),
});

export const profileSchema = z.object({
  brandName: z.string().trim().min(2).max(80),
  aboutContent: z
    .string()
    .trim()
    .refine((v) => v.split(/\s+/).filter(Boolean).length >= 400, {
      message: "About section must have at least 400 words",
    }),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6).max(200),
});
