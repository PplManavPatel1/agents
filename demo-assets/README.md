# Demo Assets — Invoice Processing Agent

Use these files to simulate the full workflow.

## Assets included

| File | Expected outcome |
|------|------------------|
| `acme-invoice.txt` | Approved / low risk — known vendor, normal amount |
| `northwind-invoice.txt` | Needs review — high value, amount outlier |
| `suspicious-invoice.txt` | Rejected / needs review — unknown vendor, duplicate-like number |
| `globex-invoice.txt` | EUR vendor, approved if within range |
| `acme-invoice.pdf` | Create with script below; same as Acme .txt for demo |

## Option 1: Simulate in the UI

1. From project root: `npm run dev`
2. Open http://localhost:5173
3. Click **Choose File** and pick a file from this folder
4. Click **Analyze Invoice**
5. Review extracted data, validation issues, anomaly warnings, and the finance report

## Option 2: Simulate from the command line

With the backend running (`npm run dev` from repo root):

```bash
cd demo-assets
chmod +x simulate.sh
./simulate.sh
```

This sends each `.txt` invoice to the API and prints a short summary (vendor, risk, status).

## Create a sample PDF (optional)

To test “upload PDF” in the UI:

```bash
node demo-assets/create-sample-pdf.js
```

Then upload `demo-assets/acme-invoice.pdf` in the app. The backend will treat it as an Acme invoice based on the filename.
