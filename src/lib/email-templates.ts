import "server-only";
import { escapeHtml } from "./security";

type Brand = { brandName: string; supportEmail?: string };

function shell(brand: Brand, title: string, bodyHtml: string) {
  const support = brand.supportEmail
    ? `<p style="margin:16px 0 0;font-size:12px;color:#6b7280">Need help? Reply to this email or write to <a href="mailto:${escapeHtml(
        brand.supportEmail
      )}" style="color:#0f766e">${escapeHtml(brand.supportEmail)}</a>.</p>`
    : "";
  return `<!doctype html><html><body style="margin:0;background:#f9f9f7;padding:24px;font-family:Arial,Helvetica,sans-serif;color:#111827">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:16px;padding:28px">
    <p style="margin:0 0 4px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#0f766e;font-weight:700">${escapeHtml(
      brand.brandName
    )}</p>
    <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#111827">${escapeHtml(title)}</h1>
    ${bodyHtml}
    ${support}
    <p style="margin:24px 0 0;font-size:11px;color:#9ca3af">This is an automated transactional email from ${escapeHtml(
      brand.brandName
    )}. Please do not share your download link.</p>
  </div>
</body></html>`;
}

const button = (href: string, label: string) =>
  `<a href="${escapeHtml(
    href
  )}" style="display:inline-block;margin:8px 0 4px;background:#0f766e;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 22px;border-radius:999px">${escapeHtml(
    label
  )}</a>`;

export function orderDeliveryEmail(params: {
  brand: Brand;
  customerName: string;
  resourceTitle: string;
  deliveryUrl: string;
  deliveryInstructions?: string;
  orderId: string;
  paymentId: string;
  invoiceNumber: string;
  amountLabel: string;
}) {
  const p = params;
  const body = `
    <p style="margin:0 0 12px;font-size:14px;line-height:1.6">Hi ${escapeHtml(p.customerName)},</p>
    <p style="margin:0 0 12px;font-size:14px;line-height:1.6">Thank you for your purchase. Your payment is confirmed and your resource is ready.</p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px">
      <tr><td style="padding:8px 0;color:#6b7280">Order ID</td><td style="padding:8px 0;text-align:right;font-weight:700">${escapeHtml(p.orderId)}</td></tr>
      <tr><td style="padding:8px 0;color:#6b7280">Payment ID</td><td style="padding:8px 0;text-align:right;font-weight:700">${escapeHtml(p.paymentId)}</td></tr>
      <tr><td style="padding:8px 0;color:#6b7280">Resource</td><td style="padding:8px 0;text-align:right;font-weight:700">${escapeHtml(p.resourceTitle)}</td></tr>
      <tr><td style="padding:8px 0;color:#6b7280">Amount paid</td><td style="padding:8px 0;text-align:right;font-weight:700">${escapeHtml(p.amountLabel)}</td></tr>
      <tr><td style="padding:8px 0;color:#6b7280">Invoice</td><td style="padding:8px 0;text-align:right;font-weight:700">${escapeHtml(p.invoiceNumber)} (attached PDF)</td></tr>
    </table>
    ${button(p.deliveryUrl, "Open your resource")}
    <p style="margin:12px 0 0;font-size:13px;line-height:1.6;color:#374151"><strong>Delivery note:</strong> ${escapeHtml(
      p.deliveryInstructions || "Use the button above to access your download."
    )}</p>
    <p style="margin:16px 0 0;font-size:13px;line-height:1.6;color:#6b7280">If this link does not open, copy this address into your browser:<br><span style="word-break:break-all;color:#0f766e">${escapeHtml(
      p.deliveryUrl
    )}</span></p>
    <p style="margin:16px 0 0;font-size:13px;line-height:1.6;color:#6b7280">Your PDF invoice is attached to this email. Please keep it for your records.</p>`;
  return shell(p.brand, "Your resource is ready", body);
}

export function manualSendEmail(params: {
  brand: Brand;
  customerName: string;
  resourceTitle: string;
  deliveryUrl: string;
  deliveryInstructions?: string;
  note?: string;
  invoiceNumber?: string;
}) {
  const p = params;
  const body = `
    <p style="margin:0 0 12px;font-size:14px;line-height:1.6">Hi ${escapeHtml(p.customerName)},</p>
    <p style="margin:0 0 12px;font-size:14px;line-height:1.6">Here is your resource: <strong>${escapeHtml(p.resourceTitle)}</strong>.</p>
    ${p.note ? `<p style="margin:0 0 12px;font-size:14px;line-height:1.6;background:#f0fdfa;border-radius:12px;padding:12px">${escapeHtml(p.note)}</p>` : ""}
    ${button(p.deliveryUrl, "Open your resource")}
    <p style="margin:12px 0 0;font-size:13px;line-height:1.6;color:#374151"><strong>Delivery note:</strong> ${escapeHtml(
      p.deliveryInstructions || "Use the button above to access your download."
    )}</p>
    ${p.invoiceNumber ? `<p style="margin:16px 0 0;font-size:13px;color:#6b7280">Invoice ${escapeHtml(p.invoiceNumber)} is attached as a PDF.</p>` : ""}`;
  return shell(p.brand, "Your resource from " + p.brand.brandName, body);
}

export function supportTicketEmail(params: {
  brand: Brand;
  name: string;
  ticketId: string;
  message: string;
  orderId?: string;
}) {
  const p = params;
  const body = `
    <p style="margin:0 0 12px;font-size:14px;line-height:1.6">Hi ${escapeHtml(p.name)},</p>
    <p style="margin:0 0 12px;font-size:14px;line-height:1.6">We received your support ticket. Our team replies within 24 hours, usually much faster.</p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px">
      <tr><td style="padding:8px 0;color:#6b7280">Ticket ID</td><td style="padding:8px 0;text-align:right;font-weight:700">${escapeHtml(p.ticketId)}</td></tr>
      ${p.orderId ? `<tr><td style="padding:8px 0;color:#6b7280">Order ID</td><td style="padding:8px 0;text-align:right;font-weight:700">${escapeHtml(p.orderId)}</td></tr>` : ""}
    </table>
    <p style="margin:0 0 12px;font-size:13px;line-height:1.6;color:#374151"><strong>Your message:</strong><br>${escapeHtml(p.message)}</p>`;
  return shell(p.brand, `Ticket ${p.ticketId} is open`, body);
}

export function contactAckEmail(params: { brand: Brand; name: string; message: string }) {
  const p = params;
  const body = `
    <p style="margin:0 0 12px;font-size:14px;line-height:1.6">Hi ${escapeHtml(p.name)},</p>
    <p style="margin:0 0 12px;font-size:14px;line-height:1.6">Thank you for contacting ${escapeHtml(p.brand.brandName)}. We received your message and will reply by email soon.</p>
    <p style="margin:0 0 12px;font-size:13px;line-height:1.6;color:#374151"><strong>Your message:</strong><br>${escapeHtml(p.message)}</p>`;
  return shell(p.brand, "We received your message", body);
}

export function testEmail(brand: Brand) {
  return shell(
    brand,
    "Test email is working",
    `<p style="margin:0 0 12px;font-size:14px;line-height:1.6">This is a test email from your admin panel. If you can read this, your email delivery settings are correct.</p>`
  );
}
