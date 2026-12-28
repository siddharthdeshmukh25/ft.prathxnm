import "server-only";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export type InvoiceData = {
  invoiceNumber: string;
  orderId: string;
  paymentId: string;
  date: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  pinCode: string;
  resourceTitle: string;
  amount: string;
  brandName: string;
};

export async function generateInvoicePdf(data: InvoiceData): Promise<Buffer> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.067, 0.094, 0.153);
  const muted = rgb(0.4, 0.44, 0.52);

  page.drawText(data.brandName, { x: 50, y: 780, size: 20, font: bold, color: ink });
  page.drawText("INVOICE", { x: 50, y: 758, size: 11, font, color: muted });
  page.drawText(`Invoice: ${data.invoiceNumber}`, { x: 380, y: 780, size: 10, font, color: muted });
  page.drawText(`Date: ${data.date}`, { x: 380, y: 764, size: 10, font, color: muted });

  const rows: [string, string][] = [
    ["Order ID", data.orderId],
    ["Payment ID", data.paymentId],
    ["Customer", data.customerName],
    ["Email", data.customerEmail],
    ["Phone", data.phone],
    ["Pin Code", data.pinCode],
    ["Resource", data.resourceTitle],
    ["Amount Paid", data.amount],
  ];

  let y = 710;
  for (const [label, value] of rows) {
    page.drawText(label, { x: 50, y, size: 10, font, color: muted });
    page.drawText(value || "-", { x: 170, y, size: 10, font: bold, color: ink });
    y -= 24;
  }
  page.drawText("Thank you for your purchase. This is a computer-generated invoice.", {
    x: 50,
    y: 80,
    size: 9,
    font,
    color: muted,
  });

  return Buffer.from(await pdf.save());
}
