import { Schema, model, models } from "mongoose";

const AdminSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    failedAttempts: { type: Number, default: 0 },
    lockoutStage: { type: Number, default: 0 },
    lockedUntil: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const SiteSettingsSchema = new Schema(
  {
    brandName: { type: String, required: true },
    tagline: String,
    logoUrl: String,
    heroHeadline: String,
    heroSubtext: String,
    aboutTitle: String,
    aboutContent: String,
    aboutImageUrl: String,
    supportEmail: String,
    phone: String,
    address: String,
    socials: {
      instagram: String,
      youtube: String,
      twitter: String,
      linkedin: String,
      github: String,
      telegram: String,
    },
  },
  { timestamps: true }
);

const GatewayConfigSchema = new Schema(
  {
    razorpay: {
      enabled: { type: Boolean, default: false },
      mode: { type: String, enum: ["test", "live"], default: "test" },
      keyId: String,
      keySecretEnc: String,
      webhookSecretEnc: String,
      allowInternational: { type: Boolean, default: false },
    },
    paypal: {
      enabled: { type: Boolean, default: false },
      mode: { type: String, enum: ["sandbox", "live"], default: "sandbox" },
      clientId: String,
      clientSecretEnc: String,
      webhookId: String,
    },
    routingMode: { type: String, enum: ["split", "razorpay_all", "dual"], default: "split" },
  },
  { timestamps: true }
);

const EmailConfigSchema = new Schema(
  {
    provider: { type: String, enum: ["gmail", "smtp"], default: "gmail" },
    gmailUser: String,
    gmailAppPassEnc: String,
    smtpHost: String,
    smtpPort: Number,
    smtpSecure: Boolean,
    smtpUser: String,
    smtpPassEnc: String,
    fromName: String,
    fromEmail: String,
  },
  { timestamps: true }
);

const ResourceSchema = new Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true, maxlength: 1000 },
    images: { type: [{ url: String, publicId: String }], validate: (v: unknown[]) => v.length <= 5 },
    priceINR: { type: Number, required: true },
    priceUSD: { type: Number, required: true },
    deliveryUrl: { type: String, required: true },
    deliveryInstructions: String,
    isActive: { type: Boolean, default: true },
    salesCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const OrderSchema = new Schema(
  {
    orderId: { type: String, required: true, unique: true },
    paymentId: { type: String, index: true },
    resourceId: { type: Schema.Types.ObjectId, ref: "Resource" },
    resourceTitle: String,
    customer: {
      name: String,
      email: String,
      gender: String,
      phone: String,
      pinCode: String,
    },
    gateway: { type: String, enum: ["razorpay", "paypal"], required: true },
    currency: { type: String, enum: ["INR", "USD"], required: true },
    amount: { type: Number, required: true },
    paymentStatus: { type: String, default: "pending" },
    deliveryStatus: { type: String, default: "pending" },
    invoiceNumber: String,
  },
  { timestamps: true }
);

const InquirySchema = new Schema(
  {
    type: { type: String, enum: ["contact", "support"], default: "contact" },
    ticketId: { type: String, unique: true, sparse: true },
    name: String,
    email: String,
    age: Number,
    orderId: String,
    issueType: String,
    message: String,
    status: { type: String, default: "new" },
    adminNote: String,
    ipHash: String,
  },
  { timestamps: true }
);

const SubscriberSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, index: true },
    sourcePage: String,
    subscribedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const AnalyticsEventSchema = new Schema(
  {
    sessionHash: String,
    path: String,
    country: String,
    referrer: String,
    utmSource: String,
    deviceType: String,
    os: String,
    browser: String,
  },
  { timestamps: true }
);
AnalyticsEventSchema.index({ createdAt: 1 });

const RateLimitSchema = new Schema({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true },
});
RateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const EmailLogSchema = new Schema(
  {
    to: String,
    subject: String,
    status: { type: String, enum: ["sent", "failed"], required: true },
    error: String,
    orderId: String,
  },
  { timestamps: true }
);

export const Admin = models.Admin || model("Admin", AdminSchema);
export const SiteSettings = models.SiteSettings || model("SiteSettings", SiteSettingsSchema);
export const GatewayConfig = models.GatewayConfig || model("GatewayConfig", GatewayConfigSchema);
export const EmailConfig = models.EmailConfig || model("EmailConfig", EmailConfigSchema);
export const Resource = models.Resource || model("Resource", ResourceSchema);
export const Order = models.Order || model("Order", OrderSchema);
export const Inquiry = models.Inquiry || model("Inquiry", InquirySchema);
export const Subscriber = models.Subscriber || model("Subscriber", SubscriberSchema);
export const AnalyticsEvent = models.AnalyticsEvent || model("AnalyticsEvent", AnalyticsEventSchema);
export const RateLimit = models.RateLimit || model("RateLimit", RateLimitSchema);
export const EmailLog = models.EmailLog || model("EmailLog", EmailLogSchema);
