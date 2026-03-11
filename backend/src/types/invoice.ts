export interface UploadedInvoiceFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

export interface ExtractedInvoiceData {
  invoiceNumber: string;
  vendorName: string;
  vendorEmail?: string;
  vendorBankAccount?: string;
  amount: number;
  currency: string;
  issueDate: string;
  dueDate: string;
  subtotal: number;
  taxAmount: number;
  lineItems: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;
  confidenceScore: number;
  extractionNotes: string[];
}

export interface ValidationIssue {
  code: string;
  severity: "low" | "medium" | "high";
  field: string;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  vendorFoundInErp: boolean;
  matchedVendorId?: string;
  issues: ValidationIssue[];
}

export interface AnomalyFinding {
  id: string;
  label: string;
  severity: "low" | "medium" | "high";
  reason: string;
  scoreImpact: number;
}

export interface AnomalyResult {
  anomalyScore: number;
  riskLevel: "low" | "medium" | "high";
  findings: AnomalyFinding[];
}

export interface InvoiceAnalysisResult {
  extractedData: ExtractedInvoiceData;
  validation: ValidationResult;
  anomaly: AnomalyResult;
  finalStatus: "approved" | "needs_review" | "rejected";
  financeReport: {
    summary: string;
    markdown: string;
    generatedAt: string;
  };
  processingMeta: {
    fileName: string;
    mimeType: string;
    fileSize: number;
    processingTimeMs: number;
  };
}
