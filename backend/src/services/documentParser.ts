import {
  INVOICE_EXTRACTION_SYSTEM_PROMPT,
  INVOICE_EXTRACTION_USER_PROMPT_TEMPLATE
} from "../prompts/invoiceExtractionPrompt.js";
import type { ExtractedInvoiceData, UploadedInvoiceFile } from "../types/invoice.js";

const VENDOR_HINTS: Array<{ match: RegExp; vendorName: string; currency: string }> = [
  { match: /acme/i, vendorName: "Acme Office Supplies LLC", currency: "USD" },
  { match: /northwind|nw/i, vendorName: "Northwind IT Services Inc", currency: "USD" },
  { match: /globex/i, vendorName: "Globex Logistics GmbH", currency: "EUR" }
];

function deterministicHash(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) % 1000000;
  }
  return Math.abs(hash);
}

function inferInvoiceNumber(fileName: string, rawSnippet: string): string {
  const fromName = fileName.match(/(inv[-_ ]?\d{3,})/i)?.[1];
  if (fromName) {
    return fromName.toUpperCase().replace(/ /g, "-");
  }
  const fromText = rawSnippet.match(/(INV[- ]?\d{3,})/i)?.[1];
  if (fromText) {
    return fromText.toUpperCase().replace(/ /g, "-");
  }
  return `INV-${new Date().getFullYear()}-${String(deterministicHash(fileName)).slice(0, 4)}`;
}

function inferVendor(fileName: string, rawSnippet: string): { vendor: string; currency: string } {
  const candidate = `${fileName} ${rawSnippet}`;
  const match = VENDOR_HINTS.find((hint) => hint.match.test(candidate));
  if (match) {
    return { vendor: match.vendorName, currency: match.currency };
  }
  return { vendor: "Unknown Vendor", currency: "USD" };
}

export function getExtractionPrompts() {
  return {
    systemPrompt: INVOICE_EXTRACTION_SYSTEM_PROMPT.trim(),
    userPromptTemplate: INVOICE_EXTRACTION_USER_PROMPT_TEMPLATE.trim()
  };
}

export async function parseInvoiceDocument(file: UploadedInvoiceFile): Promise<ExtractedInvoiceData> {
  const rawSnippet = file.buffer.toString("utf-8").slice(0, 800).replace(/\s+/g, " ").trim();
  const seed = deterministicHash(`${file.originalname}:${file.size}:${file.mimetype}`);
  const { vendor, currency } = inferVendor(file.originalname, rawSnippet);
  const invoiceNumber = inferInvoiceNumber(file.originalname, rawSnippet);

  const subtotal = 500 + (seed % 12500);
  const taxAmount = Number((subtotal * 0.08).toFixed(2));
  const amount = Number((subtotal + taxAmount).toFixed(2));
  const issueDate = new Date();
  issueDate.setDate(issueDate.getDate() - (seed % 20));
  const dueDate = new Date(issueDate);
  dueDate.setDate(dueDate.getDate() + 30);

  return {
    invoiceNumber,
    vendorName: vendor,
    vendorEmail: vendor === "Unknown Vendor" ? undefined : `ap@${vendor.toLowerCase().split(" ")[0]}.com`,
    vendorBankAccount: vendor.includes("Acme")
      ? "US-ACME-001122"
      : vendor.includes("Northwind")
        ? "US-NW-332211"
        : vendor.includes("Globex")
          ? "EU-GBX-778899"
          : `UNVERIFIED-${String(seed).slice(0, 6)}`,
    amount,
    currency,
    issueDate: issueDate.toISOString().slice(0, 10),
    dueDate: dueDate.toISOString().slice(0, 10),
    subtotal,
    taxAmount,
    lineItems: [
      {
        description: "Professional services",
        quantity: 1,
        unitPrice: subtotal,
        total: subtotal
      }
    ],
    confidenceScore: Number((0.82 + (seed % 15) / 100).toFixed(2)),
    extractionNotes: [
      "Simulated OCR + LLM extraction for demo mode.",
      `Used prompt template with file ${file.originalname}.`,
      rawSnippet ? "Detected text snippet from uploaded file." : "No readable text; fallback inference used."
    ]
  };
}
