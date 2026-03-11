import { detectAnomalies } from "../services/anomalyDetector.js";
import { parseInvoiceDocument } from "../services/documentParser.js";
import { validateAgainstErp } from "../services/erpValidator.js";
import { buildFinanceReport } from "../services/reportBuilder.js";
import type { InvoiceAnalysisResult, UploadedInvoiceFile } from "../types/invoice.js";

function resolveFinalStatus(
  highSeverityCount: number,
  riskLevel: "low" | "medium" | "high"
): InvoiceAnalysisResult["finalStatus"] {
  if (highSeverityCount >= 2 || riskLevel === "high") {
    return "rejected";
  }
  if (highSeverityCount >= 1 || riskLevel === "medium") {
    return "needs_review";
  }
  return "approved";
}

export async function processInvoice(file: UploadedInvoiceFile): Promise<InvoiceAnalysisResult> {
  const startTime = Date.now();
  const extractedData = await parseInvoiceDocument(file);
  const validation = validateAgainstErp(extractedData);
  const anomaly = detectAnomalies(extractedData, validation);
  const highSeverityCount = validation.issues.filter((issue) => issue.severity === "high").length;
  const finalStatus = resolveFinalStatus(highSeverityCount, anomaly.riskLevel);

  const partialResult: Omit<InvoiceAnalysisResult, "financeReport"> = {
    extractedData,
    validation,
    anomaly,
    finalStatus,
    processingMeta: {
      fileName: file.originalname,
      mimeType: file.mimetype,
      fileSize: file.size,
      processingTimeMs: Date.now() - startTime
    }
  };

  return {
    ...partialResult,
    financeReport: buildFinanceReport(partialResult)
  };
}
