export type DemoResource = {
  _id: string;
  title: string;
  slug: string;
  description: string;
  images: string[];
  priceINR: number;
  priceUSD: number;
  deliveryUrl: string;
  deliveryInstructions: string;
  isActive: boolean;
  salesCount: number;
  category: string;
};

export const demoResources: DemoResource[] = [
  {
    _id: "res_1",
    title: "Creator Launch Playbook",
    slug: "creator-launch-playbook",
    description:
      "A practical 48-page playbook to plan, build and launch a digital product in 30 days. Includes checklists, pricing sheets, launch email templates and a content calendar.",
    images: [
      "https://res.cloudinary.com/demo/image/upload/w_1200,q_auto/sample.jpg",
      "https://res.cloudinary.com/demo/image/upload/w_1200,q_auto/sample.jpg",
    ],
    priceINR: 499,
    priceUSD: 9,
    deliveryUrl: "https://example.com/files/creator-launch-playbook.pdf",
    deliveryInstructions: "Download the PDF and open the bonus folder first.",
    isActive: true,
    salesCount: 128,
    category: "Ebook",
  },
  {
    _id: "res_2",
    title: "Notion Content OS Template",
    slug: "notion-content-os-template",
    description:
      "A ready-to-use Notion workspace to plan reels, blogs and newsletters. Tracks ideas, drafts, publishing dates and performance in one clean board.",
    images: [
      "https://res.cloudinary.com/demo/image/upload/w_1200,q_auto/sample.jpg",
    ],
    priceINR: 799,
    priceUSD: 15,
    deliveryUrl: "https://example.com/files/notion-content-os.txt",
    deliveryInstructions: "Duplicate the Notion template using the shared link.",
    isActive: true,
    salesCount: 86,
    category: "Template",
  },
  {
    _id: "res_3",
    title: "Reels Hook Vault (300 Hooks)",
    slug: "reels-hook-vault",
    description:
      "300 tested hook lines for short-form video, grouped by niche. Copy, adapt and post. Includes a swipe file sheet and a 7-day hook challenge.",
    images: [
      "https://res.cloudinary.com/demo/image/upload/w_1200,q_auto/sample.jpg",
    ],
    priceINR: 299,
    priceUSD: 5,
    deliveryUrl: "https://example.com/files/hook-vault.pdf",
    deliveryInstructions: "Open the sheet and pick one hook per day.",
    isActive: true,
    salesCount: 214,
    category: "Swipe File",
  },
  {
    _id: "res_4",
    title: "Freelance Rate Calculator",
    slug: "freelance-rate-calculator",
    description:
      "A simple spreadsheet to calculate your hourly and project rates from income goals, tax, and billable hours. Works in Google Sheets and Excel.",
    images: [
      "https://res.cloudinary.com/demo/image/upload/w_1200,q_auto/sample.jpg",
    ],
    priceINR: 199,
    priceUSD: 3,
    deliveryUrl: "https://example.com/files/rate-calculator.xlsx",
    deliveryInstructions: "Make a copy of the sheet before editing.",
    isActive: true,
    salesCount: 47,
    category: "Tool",
  },
];

export const demoSiteSettings = {
  brandName: "Prathxnm Studio",
  tagline: "Digital resources for creators who ship.",
  logoUrl: "",
  faviconUrl: "",
  ogImageUrl: "",
  heroHeadline: "Digital resources that help you build, launch and grow.",
  heroSubtext:
    "Buy once, get the file in your inbox in seconds. No account, no password, no waiting.",
  aboutTitle: "About the Creator",
  aboutContent:
    "Hi, I am Prathxnm. I build simple digital tools and templates for creators, freelancers and small business owners. Over the last few years I have tested many ways of selling digital products, writing content, and managing clients. Most of what I learned came from real projects, real mistakes and real feedback from buyers.\n\nI started this store because buying a digital product should be easy. You should not need to create an account or remember a password to get a file you paid for. You pick the resource, pay securely, and the file and invoice arrive in your email right away. That is the whole idea behind this platform. Every part of the checkout is built around one simple question: what makes a buyer feel safe and respected when they spend money online?\n\nEvery resource here is made to be used, not just downloaded. The guides are short and practical. The templates are clean and ready to edit. The swipe files are grouped so you can find what you need in seconds. I update each product when I find a better way to do the work, and buyers get those updates free. I test every checklist on a real project before it goes into a guide, and I remove anything that only sounds good on paper but does not work in daily practice.\n\nI also care about clear pricing. There are no hidden fees, no forced subscriptions and no confusing plans. You see the price in your currency, you pay once, and the resource is yours. If a resource is not useful to you, my support desk will still listen and help you get the most from it. If something does not arrive, I resend it quickly and make sure the invoice is correct.\n\nIf something does not work, or if you need help with your order, you can raise a support ticket from the order page. I read every message myself. My goal is simple: give you useful resources, clear pricing, fast delivery and honest support. Thank you for supporting an independent creator and for trusting this small store with your work.",
  aboutImageUrl: "",
  supportEmail: "support@prathxnm.example",
  phone: "",
  address: "",
  socials: {
    instagram: "https://instagram.com/",
    youtube: "",
    twitter: "",
    linkedin: "",
    github: "",
    telegram: "",
  },
};

export const demoAdmin = {
  email: process.env.DEMO_ADMIN_EMAIL || "admin@example.com",
  password: process.env.DEMO_ADMIN_PASSWORD || "admin123",
};
