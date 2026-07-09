// invoice-pdf.ts — renders a single-page A4 invoice with pdfkit. Generation
// happens on-the-fly at download time (see invoices.controller.ts); nothing
// here touches disk or any external storage — the returned PDFDocument is
// piped straight into the HTTP response.
import PDFDocument from 'pdfkit';

export interface InvoicePdfLineItem {
  name: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
}

export interface InvoicePdfData {
  invoiceNumber: string;
  date: Date;
  customer: {
    name: string;
    email: string;
  };
  shippingAddress: string[];
  items: InvoicePdfLineItem[];
  subtotal: number;
  total: number;
}

const PAGE_MARGIN = 50;
const PAGE_WIDTH = 595.28; // A4 pt width
const CONTENT_WIDTH = PAGE_WIDTH - PAGE_MARGIN * 2;
const INK = '#1a1a1a';
const MUTED = '#6b6b6b';
const RULE = '#dddddd';
const ROW_ALT = '#f7f6f4';

function formatMoney(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric' }).format(date);
}

export function renderInvoicePdf(data: InvoicePdfData): PDFKit.PDFDocument {
  const doc = new PDFDocument({ size: 'A4', margin: PAGE_MARGIN });

  // --- Header -------------------------------------------------------------
  doc
    .font('Helvetica-Bold')
    .fontSize(20)
    .fillColor(INK)
    .text('MAISON DE PARFUM', PAGE_MARGIN, PAGE_MARGIN);
  doc
    .font('Helvetica')
    .fontSize(9)
    .fillColor(MUTED)
    .text('Luxury Fragrance House', PAGE_MARGIN, PAGE_MARGIN + 24);

  doc
    .font('Helvetica-Bold')
    .fontSize(18)
    .fillColor(INK)
    .text('INVOICE', PAGE_MARGIN, PAGE_MARGIN, { width: CONTENT_WIDTH, align: 'right' });
  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor(MUTED)
    .text(`Invoice #: ${data.invoiceNumber}`, PAGE_MARGIN, PAGE_MARGIN + 24, {
      width: CONTENT_WIDTH,
      align: 'right',
    })
    .text(`Date: ${formatDate(data.date)}`, PAGE_MARGIN, PAGE_MARGIN + 40, {
      width: CONTENT_WIDTH,
      align: 'right',
    });

  doc
    .moveTo(PAGE_MARGIN, PAGE_MARGIN + 65)
    .lineTo(PAGE_MARGIN + CONTENT_WIDTH, PAGE_MARGIN + 65)
    .strokeColor(RULE)
    .stroke();

  // --- Bill to --------------------------------------------------------------
  let cursorY = PAGE_MARGIN + 85;
  doc.font('Helvetica-Bold').fontSize(10).fillColor(INK).text('BILL TO', PAGE_MARGIN, cursorY);
  cursorY += 16;

  doc.font('Helvetica').fontSize(10).fillColor(INK).text(data.customer.name, PAGE_MARGIN, cursorY);
  cursorY += 14;
  doc.fillColor(MUTED).text(data.customer.email, PAGE_MARGIN, cursorY);
  cursorY += 14;
  for (const line of data.shippingAddress) {
    doc.fillColor(MUTED).text(line, PAGE_MARGIN, cursorY);
    cursorY += 14;
  }

  // --- Items table ----------------------------------------------------------
  const tableTop = cursorY + 20;
  const colName = PAGE_MARGIN;
  const colQty = PAGE_MARGIN + 260;
  const colUnit = PAGE_MARGIN + 330;
  const colTotal = PAGE_MARGIN + 425;
  const headerHeight = 24;

  doc.rect(PAGE_MARGIN, tableTop, CONTENT_WIDTH, headerHeight).fill(INK);
  doc
    .font('Helvetica-Bold')
    .fontSize(9)
    .fillColor('#ffffff')
    .text('ITEM', colName + 10, tableTop + 8)
    .text('QTY', colQty, tableTop + 8, { width: 50, align: 'right' })
    .text('UNIT PRICE', colUnit, tableTop + 8, { width: 85, align: 'right' })
    .text('LINE TOTAL', colTotal, tableTop + 8, { width: PAGE_MARGIN + CONTENT_WIDTH - colTotal - 10, align: 'right' });

  let rowY = tableTop + headerHeight;
  const rowHeight = 24;

  data.items.forEach((item, index) => {
    if (index % 2 === 1) {
      doc.rect(PAGE_MARGIN, rowY, CONTENT_WIDTH, rowHeight).fill(ROW_ALT);
    }
    doc
      .font('Helvetica')
      .fontSize(9.5)
      .fillColor(INK)
      .text(item.name, colName + 10, rowY + 7, { width: colQty - colName - 16 })
      .text(String(item.qty), colQty, rowY + 7, { width: 50, align: 'right' })
      .text(formatMoney(item.unitPrice), colUnit, rowY + 7, { width: 85, align: 'right' })
      .text(formatMoney(item.lineTotal), colTotal, rowY + 7, {
        width: PAGE_MARGIN + CONTENT_WIDTH - colTotal - 10,
        align: 'right',
      });
    rowY += rowHeight;
  });

  doc
    .moveTo(PAGE_MARGIN, rowY)
    .lineTo(PAGE_MARGIN + CONTENT_WIDTH, rowY)
    .strokeColor(RULE)
    .stroke();
  rowY += 14;

  // --- Totals -----------------------------------------------------------
  const labelWidth = 100;
  const valueX = colTotal;
  const valueWidth = PAGE_MARGIN + CONTENT_WIDTH - colTotal - 10;

  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor(MUTED)
    .text('Subtotal', colUnit - labelWidth + 85, rowY, { width: labelWidth, align: 'right' })
    .text(formatMoney(data.subtotal), valueX, rowY, { width: valueWidth, align: 'right' });
  rowY += 20;

  doc
    .moveTo(colUnit - 15, rowY - 4)
    .lineTo(PAGE_MARGIN + CONTENT_WIDTH, rowY - 4)
    .strokeColor(RULE)
    .stroke();

  doc
    .font('Helvetica-Bold')
    .fontSize(12)
    .fillColor(INK)
    .text('Total', colUnit - labelWidth + 85, rowY, { width: labelWidth, align: 'right' })
    .text(formatMoney(data.total), valueX, rowY, { width: valueWidth, align: 'right' });

  // --- Footer -------------------------------------------------------------
  doc
    .font('Helvetica')
    .fontSize(8.5)
    .fillColor(MUTED)
    .text(
      'Thank you for shopping with Maison de Parfum. This invoice was generated electronically and is valid without a signature.',
      PAGE_MARGIN,
      780,
      { width: CONTENT_WIDTH, align: 'center' },
    );

  return doc;
}
