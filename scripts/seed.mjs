// Seed MongoDB with an admin user, site settings and sample resources.
// Usage: set MONGODB_URI (and SEED_ADMIN_* if you want custom login) in .env, then run `npm run seed`.
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// Load .env without extra dependencies.
function loadEnv() {
  const file = path.join(process.cwd(), ".env");
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (!(m[1] in process.env)) process.env[m[1]] = v;
  }
}
loadEnv();

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set. Add it to .env and run the seed again.");
  process.exit(1);
}

const AdminSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    failedAttempts: { type: Number, default: 0 },
    lockoutStage: { type: Number, default: 0 },
    lockedUntil: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "admins" }
);

const SiteSettingsSchema = new mongoose.Schema(
  {
    brandName: { type: String, default: "Prathxnm Studio" },
    tagline: String,
    logoUrl: String,
    faviconUrl: String,
    ogImageUrl: String,
    heroHeadline: String,
    heroSubtext: String,
    aboutTitle: { type: String, default: "About the Creator" },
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
  { timestamps: true, collection: "sitesettings" }
);

const ResourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    category: { type: String, default: "Resource" },
    description: { type: String, required: true },
    images: [{ url: String, publicId: String }],
    priceINR: { type: Number, required: true },
    priceUSD: { type: Number, required: true },
    deliveryUrl: { type: String, required: true },
    deliveryInstructions: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    salesCount: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "resources" }
);

const Admin = mongoose.models.Admin || mongoose.model("Admin", AdminSchema);
const SiteSettings = mongoose.models.SiteSettings || mongoose.model("SiteSettings", SiteSettingsSchema);
const Resource = mongoose.models.Resource || mongoose.model("Resource", ResourceSchema);

const adminEmail = (process.env.SEED_ADMIN_EMAIL || process.env.DEMO_ADMIN_EMAIL || "admin@example.com").toLowerCase();
const adminPassword = process.env.SEED_ADMIN_PASSWORD || process.env.DEMO_ADMIN_PASSWORD || "admin123";
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

const aboutContent = `Hi, I am Prathxnm. I build simple digital tools and templates for creators, freelancers and small business owners. Over the last few years I have tested many ways of selling digital products, writing content, and managing clients. Most of what I learned came from real projects, real mistakes and real feedback from buyers.

I started this store because buying a digital product should be easy. You should not need to create an account or remember a password to get a file you paid for. You pick the resource, pay securely, and the file and invoice arrive in your email right away. That is the whole idea behind this platform. Every part of the checkout is built around one simple question: what makes a buyer feel safe and respected when they spend money online?

Every resource here is made to be used, not just downloaded. The guides are short and practical. The templates are clean and ready to edit. The swipe files are grouped so you can find what you need in seconds. I update each product when I find a better way to do the work, and buyers get those updates free. I test every checklist on a real project before it goes into a guide, and I remove anything that only sounds good on paper but does not work in daily practice.

I also care about clear pricing. There are no hidden fees, no forced subscriptions and no confusing plans. You see the price in your currency, you pay once, and the resource is yours. If a resource is not useful to you, my support desk will still listen and help you get the most from it. If something does not arrive, I resend it quickly and make sure the invoice is correct.

If something does not work, or if you need help with your order, you can raise a support ticket from the order page. I read every message myself. My goal is simple: give you useful resources, clear pricing, fast delivery and honest support. Thank you for supporting an independent creator and for trusting this small store with your work.`;

const sampleResources = [
  {
    title: "Creator Launch Playbook",
    slug: "creator-launch-playbook",
    category: "Ebook",
    description:
      "A practical 48-page playbook to plan, build and launch a digital product in 30 days. Includes checklists, pricing sheets, launch email templates and a content calendar.",
    images: [{ url: "https://res.cloudinary.com/demo/image/upload/w_1200,q_auto/sample.jpg", publicId: "" }],
    priceINR: 499,
    priceUSD: 9,
    deliveryUrl: "https://example.com/files/creator-launch-playbook.pdf",
    deliveryInstructions: "Download the PDF and open the bonus folder first.",
    isActive: true,
  },
  {
    title: "Notion Content OS Template",
    slug: "notion-content-os-template",
    category: "Template",
    description:
      "A ready-to-use Notion workspace to plan reels, blogs and newsletters. Tracks ideas, drafts, publishing dates and performance in one clean board.",
    images: [{ url: "https://res.cloudinary.com/demo/image/upload/w_1200,q_auto/sample.jpg", publicId: "" }],
    priceINR: 799,
    priceUSD: 15,
    deliveryUrl: "https://example.com/files/notion-content-os.txt",
    deliveryInstructions: "Duplicate the Notion template using the shared link.",
    isActive: true,
  },
  {
    title: "Reels Hook Vault (300 Hooks)",
    slug: "reels-hook-vault",
    category: "Swipe File",
    description:
      "300 tested hook lines for short-form video, grouped by niche. Copy, adapt and post. Includes a swipe file sheet and a 7-day hook challenge.",
    images: [{ url: "https://res.cloudinary.com/demo/image/upload/w_1200,q_auto/sample.jpg", publicId: "" }],
    priceINR: 299,
    priceUSD: 5,
    deliveryUrl: "https://example.com/files/hook-vault.pdf",
    deliveryInstructions: "Open the sheet and pick one hook per day.",
    isActive: true,
  },
  {
    title: "Freelance Rate Calculator",
    slug: "freelance-rate-calculator",
    category: "Tool",
    description:
      "A simple spreadsheet to calculate your hourly and project rates from income goals, tax, and billable hours. Works in Google Sheets and Excel.",
    images: [{ url: "https://res.cloudinary.com/demo/image/upload/w_1200,q_auto/sample.jpg", publicId: "" }],
    priceINR: 199,
    priceUSD: 3,
    deliveryUrl: "https://example.com/files/rate-calculator.xlsx",
    deliveryInstructions: "Make a copy of the sheet before editing.",
    isActive: true,
  },
];

async function main() {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });

  const passwordHash = await bcrypt.hash(adminPassword, 12);
  await Admin.findOneAndUpdate(
    { email: adminEmail },
    { $set: { email: adminEmail, passwordHash, failedAttempts: 0, lockoutStage: 0, lockedUntil: null } },
    { upsert: true, new: true }
  );
  console.log(`Admin ready: ${adminEmail}`);

  const existingSettings = await SiteSettings.findOne();
  if (!existingSettings) {
    await SiteSettings.create({
      brandName: "Prathxnm Studio",
      tagline: "Digital resources for creators who ship.",
      heroHeadline: "Digital resources that help you build, launch and grow.",
      heroSubtext: "Buy once, get the file in your inbox in seconds. No account, no password, no waiting.",
      aboutTitle: "About the Creator",
      aboutContent,
      supportEmail: process.env.SEED_SUPPORT_EMAIL || "support@prathxnm.example",
      socials: { instagram: "https://instagram.com/", youtube: "", twitter: "", linkedin: "", github: "", telegram: "" },
    });
    console.log("Site settings created.");
  } else {
    console.log("Site settings already exist. Skipped.");
  }

  let created = 0;
  for (const res of sampleResources) {
    const exists = await Resource.findOne({ slug: res.slug }).lean();
    if (!exists) {
      await Resource.create(res);
      created += 1;
    }
  }
  console.log(`Resources ready: ${created} added, ${sampleResources.length - created} already existed.`);
  console.log(`Site URL: ${siteUrl}`);

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error("Seed failed:", err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
