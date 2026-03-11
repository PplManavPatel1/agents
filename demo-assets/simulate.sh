#!/usr/bin/env bash
# Simulate invoice analysis for all demo assets.
# Start the backend first: from repo root run  npm run dev  (or in another terminal: npm run dev --prefix backend)

set -e
API="${API_BASE_URL:-http://localhost:4000}"
DIR="$(cd "$(dirname "$0")" && pwd)"

echo "Using API: $API"
echo ""

for file in "$DIR"/acme-invoice.txt "$DIR"/northwind-invoice.txt "$DIR"/suspicious-invoice.txt "$DIR"/globex-invoice.txt; do
  name=$(basename "$file")
  echo "--- $name ---"
  resp=$(curl -s -X POST "$API/api/invoices/analyze" -F "invoice=@$file")
  echo "$resp" | grep -o '"invoiceNumber":"[^"]*"' | head -1
  echo "$resp" | grep -o '"vendorName":"[^"]*"' | head -1
  echo "$resp" | grep -o '"riskLevel":"[^"]*"' | head -1
  echo "$resp" | grep -o '"finalStatus":"[^"]*"' | head -1
  echo ""
done

echo "Done. For full UI: open http://localhost:5173 and upload files from $DIR"
