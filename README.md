# Invoice Processing Agent

Production-style demo project for automating invoice operations for finance teams using an AI-agent workflow.

## What this demonstrates

- Invoice upload and automated data extraction
- ERP validation against vendor master and payment rules
- Anomaly detection and risk scoring
- Finance-ready validation report generation
- Enterprise-friendly architecture with clear separation of frontend/backend/agent layers

## System Architecture

```mermaid
flowchart LR
    A[React + Vite UI] --> B[Express API Layer]
    B --> C[Invoice Agent Orchestrator]
    C --> D[Document Parser]
    C --> E[ERP Validator]
    C --> F[Anomaly Detector]
    C --> G[Report Builder]
    E --> H[(Mock ERP Vendor Data)]
    G --> I[Validation Report JSON + Markdown]
```

### Architecture notes

- **Frontend (React + TypeScript)**: File upload UI, analysis trigger, and rich result rendering.
- **Backend (Express + TypeScript)**: API endpoints and orchestration entry point.
- **Agent layer**: Pipeline-style business logic (`parse -> validate -> detect anomalies -> report`).
- **Data layer**: Mock ERP vendor data and known invoice history for duplicate checks.

## Repository Structure

```text
.
├── backend
│   ├── api/index.ts                     # Vercel serverless entrypoint
│   ├── src
│   │   ├── agents/invoiceAgent.ts       # Main orchestration logic
│   │   ├── data/mockErpVendors.ts       # Mock ERP records
│   │   ├── prompts/invoiceExtractionPrompt.ts
│   │   ├── routes/health.ts
│   │   ├── routes/invoices.ts
│   │   ├── services
│   │   │   ├── anomalyDetector.ts
│   │   │   ├── documentParser.ts
│   │   │   ├── erpValidator.ts
│   │   │   └── reportBuilder.ts
│   │   ├── types/invoice.ts
│   │   ├── app.ts
│   │   └── server.ts
│   ├── vercel.json
│   └── package.json
├── frontend
│   ├── src/App.tsx                      # Demo UI
│   ├── src/App.css
│   ├── src/index.css
│   └── package.json
├── package.json                         # Root scripts for local developer flow
└── README.md
```

## Local Setup

### Prerequisites

- Node.js 20+
- npm 10+

### Run locally

```bash
npm run install:all
npm run dev
```

This starts:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`

## Agent Workflow

1. Upload invoice file (PDF/image/text for demo)
2. Parse document and extract invoice fields
3. Validate against mock ERP rules
4. Run anomaly detection
5. Generate finance validation report
6. Return final status: `approved`, `needs_review`, or `rejected`

## Backend API Endpoints

- `GET /api/health` - service health
- `GET /api/invoices/prompts` - LLM prompts used by extraction module
- `POST /api/invoices/analyze` - analyze uploaded invoice file (`multipart/form-data`, field: `invoice`)
- `POST /api/invoices/analyze-sample` - run predefined sample payloads for demo

## Example API Requests

### Analyze uploaded invoice

```bash
curl -X POST http://localhost:4000/api/invoices/analyze \
  -F "invoice=@./sample-invoice.pdf"
```

### Analyze sample scenarios

```bash
curl -X POST http://localhost:4000/api/invoices/analyze-sample \
  -H "Content-Type: application/json" \
  -d '{"sampleId":"northwind-high-value"}'
```

## Example API Response (trimmed)

```json
{
  "extractedData": {
    "invoiceNumber": "NW-2026-0199",
    "vendorName": "Northwind IT Services Inc",
    "amount": 19890,
    "currency": "USD",
    "issueDate": "2026-03-01",
    "dueDate": "2026-03-31",
    "confidenceScore": 0.91
  },
  "validation": {
    "isValid": false,
    "vendorFoundInErp": true,
    "issues": [
      {
        "code": "AMOUNT_OUTLIER",
        "severity": "medium",
        "field": "amount",
        "message": "Amount outside normal range (1000-20000)."
      }
    ]
  },
  "anomaly": {
    "anomalyScore": 35,
    "riskLevel": "medium",
    "findings": [
      {
        "id": "high-value",
        "label": "High Value Invoice",
        "severity": "medium",
        "reason": "Invoice amount exceeds high-value threshold of 15,000."
      }
    ]
  },
  "finalStatus": "needs_review",
  "financeReport": {
    "summary": "Invoice NW-2026-0199 processed with 1 validation issue(s) and 1 anomaly finding(s)."
  }
}
```

## LLM Prompts Used by the Agent

Located at `backend/src/prompts/invoiceExtractionPrompt.ts`

- **System prompt**: Instructs enterprise extraction behavior and required fields.
- **User prompt template**: Injects filename, MIME type, and raw snippet.

The current implementation uses a deterministic extraction simulator for reliability in local demos; the prompt layer is structured for easy replacement with a real OCR + LLM pipeline.

## UI Features

The frontend includes:

- Upload invoice
- Analyze button
- Extracted data panel
- Validation issue list
- Anomaly warnings
- Generated finance report preview

## Deployment Instructions

### Frontend (Vercel)

1. Import `frontend` as a Vercel project.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Set env var:
   - `VITE_API_BASE_URL=https://<backend-domain>`

### Backend Option A (Vercel Serverless)

1. Import `backend` as separate Vercel project.
2. `vercel.json` already routes all traffic to `api/index.ts`.
3. Deploy and copy generated backend URL.

### Backend Option B (Railway)

1. Create new Railway project from `backend`.
2. Build command: `npm run build`
3. Start command: `npm run start`
4. Set `PORT` environment variable (Railway usually injects this automatically).

## Client Demo Script (Finance Team)

### Suggested 10-minute demo flow

1. **Business context**: “AP teams manually process invoices; this system automates extraction, controls, and risk checks.”
2. **Upload standard invoice**: show quick extraction and likely `approved` result.
3. **Upload suspicious invoice**: demonstrate high-risk flag (`needs_review` or `rejected`).
4. **Show findings**: point to ERP mismatches, duplicates, and anomaly score.
5. **Show report**: explain how analysts can use generated output for audit trail.
6. **Close with ROI**: reduced manual entry, faster cycle time, stronger fraud controls.

### Example invoice inputs for demo

- `Acme Office Supplies` invoice with normal terms
- `Northwind IT` high-value invoice
- Unknown vendor invoice with reused invoice number

### Example outputs to highlight

- Auto-populated fields (vendor, amount, due date)
- ERP validation issue codes
- Risk level and anomaly score
- Final recommended action

## Business Value Narrative

- **Efficiency**: Cuts manual AP processing time.
- **Accuracy**: Standardized extraction and field-level validation.
- **Risk reduction**: Automated duplicate/vendor/bank checks and anomaly scoring.
- **Auditability**: Structured finance report for every processed invoice.

## Production hardening ideas (next step)

- Plug in OCR (`AWS Textract`, `Azure Document Intelligence`, or `Google Document AI`)
- Connect to live ERP (SAP, Oracle, NetSuite) for vendor + PO validation
- Add user auth and role-based review queues
- Store invoices/results in Postgres
- Add event-driven retries and observability dashboards
