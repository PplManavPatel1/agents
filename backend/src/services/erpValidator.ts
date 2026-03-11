import { KNOWN_INVOICE_NUMBERS, MOCK_ERP_VENDORS } from "../data/mockErpVendors.js";
import type { ExtractedInvoiceData, ValidationIssue, ValidationResult } from "../types/invoice.js";

export function validateAgainstErp(invoice: ExtractedInvoiceData): ValidationResult {
  const issues: ValidationIssue[] = [];
  const vendor = MOCK_ERP_VENDORS.find((item) => {
    const aliases = [item.legalName, ...item.knownAliases];
    return aliases.some((alias) => invoice.vendorName.toLowerCase().includes(alias.toLowerCase()));
  });

  if (!vendor) {
    issues.push({
      code: "VENDOR_NOT_FOUND",
      severity: "high",
      field: "vendorName",
      message: "Vendor does not exist in ERP master data."
    });
  } else {
    if (invoice.currency !== vendor.expectedCurrency) {
      issues.push({
        code: "CURRENCY_MISMATCH",
        severity: "high",
        field: "currency",
        message: `Expected ${vendor.expectedCurrency} for this vendor, got ${invoice.currency}.`
      });
    }

    if (!invoice.vendorBankAccount || !vendor.approvedBankAccounts.includes(invoice.vendorBankAccount)) {
      issues.push({
        code: "BANK_ACCOUNT_UNVERIFIED",
        severity: "high",
        field: "vendorBankAccount",
        message: "Vendor bank account is not on approved ERP list."
      });
    }

    if (
      invoice.amount < vendor.typicalAmountRange.min ||
      invoice.amount > vendor.typicalAmountRange.max
    ) {
      issues.push({
        code: "AMOUNT_OUTLIER",
        severity: "medium",
        field: "amount",
        message: `Amount outside normal range (${vendor.typicalAmountRange.min}-${vendor.typicalAmountRange.max}).`
      });
    }

    const issueDate = new Date(invoice.issueDate);
    const dueDate = new Date(invoice.dueDate);
    const expectedDueDate = new Date(issueDate);
    expectedDueDate.setDate(issueDate.getDate() + vendor.paymentTermsDays);
    if (dueDate < expectedDueDate) {
      issues.push({
        code: "PAYMENT_TERMS_MISMATCH",
        severity: "medium",
        field: "dueDate",
        message: `Due date appears earlier than agreed ${vendor.paymentTermsDays}-day terms.`
      });
    }
  }

  if (KNOWN_INVOICE_NUMBERS.has(invoice.invoiceNumber)) {
    issues.push({
      code: "POTENTIAL_DUPLICATE",
      severity: "high",
      field: "invoiceNumber",
      message: "Invoice number already exists in ERP history."
    });
  }

  return {
    isValid: issues.every((issue) => issue.severity === "low"),
    vendorFoundInErp: Boolean(vendor),
    matchedVendorId: vendor?.id,
    issues
  };
}
