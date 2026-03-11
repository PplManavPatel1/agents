#!/usr/bin/env node
/**
 * Creates a minimal valid PDF named acme-invoice.pdf in this folder.
 * Run from repo root: node demo-assets/create-sample-pdf.js
 * Then upload acme-invoice.pdf in the UI to simulate PDF upload.
 */
const fs = require("fs");
const path = require("path");

const dir = path.join(__dirname);
const out = path.join(dir, "acme-invoice.pdf");

// Minimal single-page PDF (valid for viewers; content is placeholder)
const minimalPdf = Buffer.from(
  [
    "%PDF-1.4",
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >> endobj",
    "4 0 obj << /Length 44 >> stream",
    "BT /F1 12 Tf 100 700 Td (Acme Invoice INV-2026-1002) Tj ET",
    "endstream endobj",
    "xref",
    "0 5",
    "0000000000 65535 f ",
    "0000000009 00000 n ",
    "0000000058 00000 n ",
    "0000000115 00000 n ",
    "000000206 00000 n ",
    "trailer << /Size 5 /Root 1 0 R >>",
    "startxref",
    "303",
    "%%EOF"
  ].join("\n"),
  "utf8"
);

fs.writeFileSync(out, minimalPdf);
console.log("Created:", out);
