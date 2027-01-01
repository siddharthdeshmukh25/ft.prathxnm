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
    brandName: { type: String, required: true, default: "Digital Store" },
    tagline: String,
    logoUrl: { type: String, default: "" },
    faviconUrl: { type: String, default: "" },
    ogImageUrl: { type: String, default: "" },
    heroHeadline: String,
    heroSubtext: String,
    aboutTitle: { type: String, default: "About the Creator" },
    aboutContent: String,
    aboutImageUrl: { type: String, default: "" },
    supportEmail: { type: String, default: "" },
    turnstileSiteKey: { type: String, default: "" },
    turnstileSecretEnc: { type: String, default: "" },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    socials: {
      instagram: { type: String, default: "" },
      youtube: { type: String, default: "" },
      twitter: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      github: { type: String, default: "" },
      telegram: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

const GatewayConfigSchema = new Schema(
  {
    razorpay: {
      enabled: { type: Boolean, default: false },
      mode: { type: String, enum: ["test", "live"], default: "live" },
      keyId: { type: String, default: "" },
      keySecretEnc: { type: String, default: "" },
      webhookSecretEnc: { type: String, default: "" },
      allowInternational: { type: Boolean, default: false },
    },
    paypal: {
      enabled: { type: Boolean, default: false },
      mode: { type: String, enum: ["sandbox", "live"], default: "live" },
      clientId: { type: String, default: "" },
      clientSecretEnc: { type: String, default: "" },
      webhookId: { type: String, default: "" },
    },
    routingMode: { type: String, enum: ["split", "razorpay_all", "dual"], default: "split" },
  },
  { timestamps: true }
);

const EmailConfigSchema = new Schema(
  {
    provider: { type: String, enum: ["gmail", "smtp"], default: "gmail" },
    gmailUser: { type: String, default: "" },
    gmailAppPassEnc: { type: String, default: "" },
    smtpHost: { type: String, default: "" },
    smtpPort: { type: Number, default: 587 },
    smtpSecure: { type: Boolean, default: false },
    smtpUser: { type: String, default: "" },
    smtpPassEnc: { type: String, default: "" },
    fromName: { type: String, default: "" },
    fromEmail: { type: String, default: "" },
  },
  { timestamps: true }
);

const ResourceImageSchema = new Schema({ url: String, publicId: String }, { _id: false });

const ResourceSchema = new Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    category: { type: String, default: "Resource" },
    description: { type: String, required: true, maxlength: 1000 },
    images: {
      type: [ResourceImageSchema],
      validate: {
        validator: (v: unknown[]) => Array.isArray(v) && v.length <= 5,
        message: "Up to 5 images are allowed",
      },
      default: [],
    },
    priceINR: { type: Number, required: true },
    priceUSD: { type: Number, required: true },
    deliveryUrl: { type: String, required: true },
    deliveryInstructions: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    salesCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);
ResourceSchema.index({ isActive: 1, createdAt: -1 });

const OrderSchema = new Schema(
  {
    orderId: { type: String, required: true, unique: true },
    paymentId: { type: String, index: true, default: "" },
    gatewayOrderId: { type: String, default: "" },
    resourceId: { type: Schema.Types.ObjectId, ref: "Resource" },
    resourceTitle: String,
    customer: {
      name: String,
      email: String,
      gender: String,
      phone: String,
      pinCode: String,
    },
    gateway: { type: String, enum: ["razorpay", "paypal", "manual"], required: true },
    currency: { type: String, enum: ["INR", "USD"], required: true },
    amount: { type: Number, required: true },
    paymentStatus: { type: String, enum: ["pending", "paid", "failed"], default: "pending", index: true },
    deliveryStatus: { type: String, enum: ["pending", "sent", "failed"], default: "pending", index: true },
    invoiceNumber: { type: String, default: "" },
    deliveredAt: { type: Date, default: null },
  },
  { timestamps: true }
);
OrderSchema.index({ createdAt: -1 });

const InquirySchema = new Schema(
  {
    type: { type: String, enum: ["contact", "support"], default: "contact", index: true },
    ticketId: { type: String, default: undefined },
    name: String,
    email: String,
    age: Number,
    orderId: { type: String, default: "" },
    issueType: { type: String, default: "" },
    priority: { type: String, enum: ["normal", "high"], default: "normal" },
    message: String,
    status: {
      type: String,
      enum: ["new", "open", "ticket_open", "in_progress", "resolved"],
      default: "new",
    },
    adminNote: { type: String, default: "" },
    ipHash: String,
  },
  { timestamps: true }
);
InquirySchema.index({ createdAt: -1 });

const SubscriberSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, index: true },
    sourcePage: { type: String, default: "/" },
    ipHash: { type: String, default: "", index: true },
    subscribedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const AnalyticsEventSchema = new Schema(
  {
    sessionHash: { type: String, index: true },
    path: { type: String, index: true },
    country: { type: String, default: "Unknown" },
    referrer: { type: String, default: "" },
    utmSource: { type: String, default: "" },
    utmCampaign: { type: String, default: "" },
    deviceType: { type: String, default: "desktop" },
    os: { type: String, default: "Unknown" },
    browser: { type: String, default: "Unknown" },
  },
  { timestamps: true }
);
AnalyticsEventSchema.index({ createdAt: -1 });

const RateLimitSchema = new Schema({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true },
});
RateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const EmailLogSchema = new Schema(
  {
    to: { type: String, required: true },
    subject: String,
    kind: { type: String, enum: ["order", "manual", "support", "test"], default: "order" },
    status: { type: String, enum: ["sent", "failed"], required: true },
    error: String,
    orderId: String,
    resourceTitle: String,
  },
  { timestamps: true }
);
EmailLogSchema.index({ createdAt: -1 });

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
