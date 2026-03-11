import { useMemo, useState } from "react";
import "./App.css";

type Severity = "low" | "medium" | "high";

interface AnalysisResponse {
  extractedData: {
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
    confidenceScore: number;
    extractionNotes: string[];
  };
  validation: {
    isValid: boolean;
    vendorFoundInErp: boolean;
    matchedVendorId?: string;
    issues: Array<{ code: string; severity: Severity; field: string; message: string }>;
  };
  anomaly: {
    anomalyScore: number;
    riskLevel: Severity;
    findings: Array<{ id: string; label: string; severity: Severity; reason: string; scoreImpact: number }>;
  };
  finalStatus: "approved" | "needs_review" | "rejected";
  financeReport: { summary: string; markdown: string; generatedAt: string };
  processingMeta: { fileName: string; mimeType: string; fileSize: number; processingTimeMs: number };
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const highSeverityWarnings = useMemo(
    () => result?.validation.issues.filter((i) => i.severity === "high").length ?? 0,
    [result]
  );

  const analyzeInvoice = async () => {
    if (!file) {
      setError("Select an invoice file first.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const formData = new FormData();
      formData.append("invoice", file);
      const response = await fetch(`${API_BASE_URL}/api/invoices/analyze`, { method: "POST", body: formData });
      if (!response.ok) throw new Error(await response.text() || "Failed to analyze invoice.");
      setResult(await response.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unexpected error.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const f = e.dataTransfer.files?.[0];
    if (f && /\.(pdf|png|jpg|jpeg|txt)$/i.test(f.name)) setFile(f);
  };

  return (
    <div className="inv-app">
      <header className="inv-header">
        <div className="inv-header-inner">
          <span className="inv-logo-mark">AP</span>
          <div>
            <h1 className="inv-title">Invoice Processing Agent</h1>
            <p className="inv-subtitle">Extract, validate, and report on invoices with AI-powered automation</p>
          </div>
        </div>
      </header>

      <div className="inv-container">
        <section className="inv-upload-section">
          <div
            className={`inv-dropzone ${dragActive ? "inv-dropzone--active" : ""} ${file ? "inv-dropzone--has-file" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
          >
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.txt"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="inv-dropzone-input"
              id="inv-file"
            />
            <label htmlFor="inv-file" className="inv-dropzone-label">
              <span className="inv-dropzone-icon">📄</span>
              <span className="inv-dropzone-text">
                {file ? file.name : "Drag & drop invoice or click to browse"}
              </span>
              <span className="inv-dropzone-hint">PDF, image, or text · Max 8MB</span>
            </label>
            <button
              type="button"
              className="inv-btn inv-btn--primary"
              onClick={analyzeInvoice}
              disabled={!file || isLoading}
            >
              {isLoading ? (
                <span className="inv-spinner" aria-hidden />
              ) : (
                "Analyze invoice"
              )}
            </button>
          </div>
          {error && <p className="inv-error-msg">{error}</p>}
        </section>

        {result && (
          <>
            <div className="inv-kpi-strip">
              <div className="inv-kpi inv-kpi--status">
                <span className="inv-kpi-label">Status</span>
                <span className={`inv-kpi-value inv-status-badge inv-status-badge--${result.finalStatus}`}>
                  {result.finalStatus.replace("_", " ")}
                </span>
              </div>
              <div className="inv-kpi">
                <span className="inv-kpi-label">Amount</span>
                <span className="inv-kpi-value inv-kpi-amount">
                  {result.extractedData.currency} {result.extractedData.amount.toFixed(2)}
                </span>
              </div>
              <div className="inv-kpi">
                <span className="inv-kpi-label">Risk level</span>
                <span className={`inv-kpi-value inv-risk-pill inv-risk-pill--${result.anomaly.riskLevel}`}>
                  {result.anomaly.riskLevel}
                </span>
              </div>
              <div className="inv-kpi">
                <span className="inv-kpi-label">Anomaly score</span>
                <span className="inv-kpi-value">{result.anomaly.anomalyScore}/100</span>
              </div>
              <div className="inv-kpi">
                <span className="inv-kpi-label">ERP match</span>
                <span className="inv-kpi-value">
                  {result.validation.vendorFoundInErp ? "✓ Verified" : "—"}
                </span>
              </div>
            </div>

            <div className="inv-grid">
              <section className="inv-card inv-card--data">
                <h2 className="inv-card-title">Extracted data</h2>
                <dl className="inv-dl">
                  <div><dt>Invoice #</dt><dd>{result.extractedData.invoiceNumber}</dd></div>
                  <div><dt>Vendor</dt><dd>{result.extractedData.vendorName}</dd></div>
                  <div><dt>Amount</dt><dd>{result.extractedData.currency} {result.extractedData.amount.toFixed(2)}</dd></div>
                  <div><dt>Issue date</dt><dd>{result.extractedData.issueDate}</dd></div>
                  <div><dt>Due date</dt><dd>{result.extractedData.dueDate}</dd></div>
                  <div><dt>Confidence</dt><dd>{(result.extractedData.confidenceScore * 100).toFixed(0)}%</dd></div>
                </dl>
              </section>

              <section className="inv-card inv-card--validation">
                <h2 className="inv-card-title">Validation & anomalies</h2>
                <p className="inv-card-meta">
                  {result.validation.issues.length} issue(s) · {highSeverityWarnings} high severity
                </p>
                {result.anomaly.findings.length > 0 && (
                  <ul className="inv-findings">
                    {result.anomaly.findings.map((f) => (
                      <li key={f.id} className={`inv-finding inv-finding--${f.severity}`}>
                        <span className="inv-finding-badge">{f.severity}</span>
                        <span>{f.label}: {f.reason}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {result.validation.issues.length > 0 && (
                  <ul className="inv-issues">
                    {result.validation.issues.map((issue) => (
                      <li key={`${issue.code}-${issue.field}`} className={`inv-issue inv-issue--${issue.severity}`}>
                        <span className="inv-issue-code">{issue.code}</span>
                        {issue.message}
                      </li>
                    ))}
                  </ul>
                )}
                {result.anomaly.findings.length === 0 && result.validation.issues.length === 0 && (
                  <p className="inv-empty">No issues or anomalies detected.</p>
                )}
              </section>
            </div>

            <section className="inv-card inv-card--report">
              <h2 className="inv-card-title">Finance validation report</h2>
              <p className="inv-report-summary">{result.financeReport.summary}</p>
              <pre className="inv-report-pre">{result.financeReport.markdown}</pre>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
