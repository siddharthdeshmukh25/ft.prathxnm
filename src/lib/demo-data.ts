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

export const fallbackResources: DemoResource[] = [];

export const demoSiteSettings = {
  brandName: "Prathxnm Studio",
  tagline: "Digital resources for creators who ship.",
  logoUrl: "",
  faviconUrl: "",
  ogImageUrl: "",
  heroHeadline: "Digital resources that help you build, launch and grow.",
  heroSubtext:
    "Practical guides, templates, and tools for creators. Checkout is simple, and your download arrives by email.",
  aboutTitle: "About the Creator",
  aboutContent:
    "Hi, I am Prathxnm. I build simple digital tools and templates for creators, freelancers, and small business owners. Over the last few years, I have tested ways to sell digital products, write content, and manage clients. Most of what I learned came from real projects and feedback from buyers.\n\nI started this store to make useful digital resources easy to find and simple to purchase. Choose a resource, complete checkout, and your download and invoice arrive by email. Every part of the experience is designed to feel clear and dependable.\n\nEvery resource here is made to be used, not just downloaded. The guides are practical, the templates are ready to edit, and the swipe files are easy to browse. I update products when I find a better way to do the work, and buyers get those updates free.\n\nI also care about clear pricing. There are no hidden fees or confusing plans. You see the price in your currency, pay once, and get the resource. If something does not arrive or you need help with an order, contact support and I will help sort it out.\n\nMy goal is simple: useful resources, clear pricing, fast delivery, and honest support. Thank you for supporting an independent creator and trusting this small store with your work.",
  aboutImageUrl: "",
  supportEmail: "support@prathxnm.example",
  turnstileSiteKey: "",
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
