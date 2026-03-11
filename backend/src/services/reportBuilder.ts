import type { InvoiceAnalysisResult } from "../types/invoice.js";

export function buildFinanceReport(
  partial: Omit<InvoiceAnalysisResult, "financeReport">
): InvoiceAnalysisResult["financeReport"] {
  const issueCount = partial.validation.issues.length;
  const findingCount = partial.anomaly.findings.length;
  const summary = `Invoice ${partial.extractedData.invoiceNumber} processed with ${issueCount} validation issue(s) and ${findingCount} anomaly finding(s).`;

  const markdown = [
    "# Invoice Validation Report",
    "",
    `- **Invoice Number:** ${partial.extractedData.invoiceNumber}`,
    `- **Vendor:** ${partial.extractedData.vendorName}`,
    `- **Amount:** ${partial.extractedData.currency} ${partial.extractedData.amount.toFixed(2)}`,
    `- **Risk Level:** ${partial.anomaly.riskLevel.toUpperCase()} (${partial.anomaly.anomalyScore}/100)`,
    `- **Final Status:** ${partial.finalStatus.toUpperCase()}`,
    "",
    "## Validation Issues",
    partial.validation.issues.length
      ? partial.validation.issues
          .map((issue) => `- [${issue.severity.toUpperCase()}] ${issue.code}: ${issue.message}`)
          .join("\n")
      : "- No validation issues found.",
    "",
    "## Anomaly Findings",
    partial.anomaly.findings.length
      ? partial.anomaly.findings
          .map((finding) => `- [${finding.severity.toUpperCase()}] ${finding.label}: ${finding.reason}`)
          .join("\n")
      : "- No anomalies detected.",
    "",
    "## Recommended Action",
    partial.finalStatus === "approved"
      ? "- Auto-approve for payment run."
      : partial.finalStatus === "needs_review"
        ? "- Route to AP analyst for manual review."
        : "- Escalate to finance controls and hold payment."
  ].join("\n");

  return {
    summary,
    markdown,
    generatedAt: new Date().toISOString()
  };
}
