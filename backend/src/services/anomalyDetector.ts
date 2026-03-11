import type { AnomalyFinding, AnomalyResult, ExtractedInvoiceData, ValidationResult } from "../types/invoice.js";

export function detectAnomalies(
  invoice: ExtractedInvoiceData,
  validation: ValidationResult
): AnomalyResult {
  const findings: AnomalyFinding[] = [];

  if (invoice.amount > 15000) {
    findings.push({
      id: "high-value",
      label: "High Value Invoice",
      severity: "medium",
      reason: "Invoice amount exceeds high-value threshold of 15,000.",
      scoreImpact: 25
    });
  }

  if (invoice.vendorName === "Unknown Vendor") {
    findings.push({
      id: "unknown-vendor",
      label: "Unknown Vendor",
      severity: "high",
      reason: "Vendor identity could not be matched confidently.",
      scoreImpact: 35
    });
  }

  const issueDate = new Date(invoice.issueDate);
  const day = issueDate.getDay();
  if (day === 0 || day === 6) {
    findings.push({
      id: "weekend-issue",
      label: "Weekend Invoice Date",
      severity: "low",
      reason: "Invoice issued on weekend, uncommon for this workflow.",
      scoreImpact: 10
    });
  }

  if (validation.issues.some((issue) => issue.code === "POTENTIAL_DUPLICATE")) {
    findings.push({
      id: "duplicate-number",
      label: "Potential Duplicate",
      severity: "high",
      reason: "Invoice number appears in previous ERP records.",
      scoreImpact: 30
    });
  }

  if (Math.round(invoice.amount) === invoice.amount && invoice.amount > 5000) {
    findings.push({
      id: "rounded-total",
      label: "Rounded Total Value",
      severity: "low",
      reason: "Large rounded totals can indicate manual edits.",
      scoreImpact: 8
    });
  }

  const anomalyScore = Math.min(100, findings.reduce((sum, item) => sum + item.scoreImpact, 0));
  const riskLevel = anomalyScore >= 60 ? "high" : anomalyScore >= 25 ? "medium" : "low";

  return {
    anomalyScore,
    riskLevel,
    findings
  };
}
