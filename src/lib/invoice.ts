import "server-only";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { escapeHtml } from "./security";

export type InvoiceData = {
  invoiceNumber: string;
  orderId: string;
  paymentId: string;
  date: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  pinCode: string;
  gender?: string;
  gateway?: string;
  resourceTitle: string;
  amount: string;
  brandName: string;
  brandAddress?: string;
  brandEmail?: string;
};

export async function generateInvoicePdf(data: InvoiceData): Promise<Buffer> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.067, 0.094, 0.153);
  const muted = rgb(0.4, 0.44, 0.52);
  const brand = rgb(0.059, 0.463, 0.431);
  const line = rgb(0.898, 0.906, 0.922);

  page.drawRectangle({ x: 0, y: 792, width: 595, height: 50, color: brand });

  page.drawText(data.brandName, { x: 50, y: 742, size: 20, font: bold, color: ink });
  if (data.brandAddress) page.drawText(data.brandAddress.slice(0, 80), { x: 50, y: 726, size: 9, font, color: muted });
  if (data.brandEmail) page.drawText(data.brandEmail, { x: 50, y: 712, size: 9, font, color: muted });

  page.drawText("PDF INVOICE", { x: 50, y: 676, size: 11, font: bold, color: brand });
  page.drawText(`Invoice No: ${data.invoiceNumber}`, { x: 350, y: 742, size: 10, font, color: muted });
  page.drawText(`Invoice Date: ${data.date}`, { x: 350, y: 727, size: 10, font, color: muted });
  page.drawText(`Order ID: ${data.orderId}`, { x: 350, y: 712, size: 10, font, color: muted });
  page.drawText(`Payment ID: ${data.paymentId || "-"}`, { x: 350, y: 697, size: 10, font, color: muted });

  page.drawLine({ start: { x: 50, y: 650 }, end: { x: 545, y: 650 }, thickness: 1, color: line });

  page.drawText("BILLED TO", { x: 50, y: 626, size: 9, font: bold, color: muted });
  page.drawText(data.customerName || "-", { x: 50, y: 610, size: 11, font: bold, color: ink });
  page.drawText(data.customerEmail || "-", { x: 50, y: 596, size: 10, font, color: muted });
  page.drawText(`Phone: ${data.phone || "-"}   Pin Code: ${data.pinCode || "-"}`, { x: 50, y: 582, size: 10, font, color: muted });
  if (data.gender) page.drawText(`Gender: ${data.gender}`, { x: 50, y: 568, size: 10, font, color: muted });

  page.drawRectangle({ x: 50, y: 488, width: 495, height: 34, color: rgb(0.976, 0.98, 0.98) });
  page.drawText("ITEM", { x: 62, y: 500, size: 9, font: bold, color: muted });
  page.drawText("AMOUNT PAID", { x: 420, y: 500, size: 9, font: bold, color: muted });

  page.drawText((data.resourceTitle || "-").slice(0, 62), { x: 62, y: 462, size: 11, font: bold, color: ink });
  page.drawText("Digital resource - instant email delivery", { x: 62, y: 446, size: 9, font, color: muted });
  page.drawText(data.amount || "-", { x: 420, y: 462, size: 11, font: bold, color: ink });

  page.drawLine({ start: { x: 50, y: 424 }, end: { x: 545, y: 424 }, thickness: 1, color: line });
  page.drawText("Total Paid", { x: 400, y: 404, size: 10, font: bold, color: muted });
  page.drawText(data.amount || "-", { x: 420, y: 384, size: 13, font: bold, color: brand });

  if (data.gateway) page.drawText(`Payment gateway: ${data.gateway}`, { x: 50, y: 404, size: 10, font, color: muted });

  page.drawText("Digital product. Non-refundable once emailed, except duplicate payments or failed delivery.", {
    x: 50,
    y: 90,
    size: 9,
    font,
    color: muted,
  });
  page.drawText("Thank you for your purchase. This is a computer-generated invoice.", {
    x: 50,
    y: 74,
    size: 9,
    font,
    color: muted,
  });

  return Buffer.from(await pdf.save());
}

/** Standalone HTML invoice for the admin "View Invoice" fallback when PDF is not needed. */
export function invoiceHtml(data: InvoiceData) {
  return `<html><body>${escapeHtml(JSON.stringify(data))}</body></html>`;
}
