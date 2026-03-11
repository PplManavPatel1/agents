import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { processInvoice } from "../agents/invoiceAgent.js";
import { getExtractionPrompts } from "../services/documentParser.js";

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES }
});

export const invoicesRouter = Router();

const samplePayloadSchema = z.object({
  sampleId: z.enum(["acme-standard", "northwind-high-value", "unknown-suspicious"])
});

function sampleContent(sampleId: z.infer<typeof samplePayloadSchema>["sampleId"]) {
  if (sampleId === "acme-standard") {
    return Buffer.from("Invoice INV-2026-1002 Acme Office Supplies LLC total 2340.25 due 2026-03-31");
  }
  if (sampleId === "northwind-high-value") {
    return Buffer.from("Invoice NW-2026-0199 Northwind IT Services Inc total 19890 due 2026-03-15");
  }
  return Buffer.from("Invoice INV-2024-1001 unknown vendor total 10000 immediate due");
}

invoicesRouter.get("/prompts", (_req, res) => {
  res.json(getExtractionPrompts());
});

invoicesRouter.post("/analyze", upload.single("invoice"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Missing file. Use multipart form-data with field 'invoice'." });
  }

  const result = await processInvoice({
    originalname: req.file.originalname,
    mimetype: req.file.mimetype,
    size: req.file.size,
    buffer: req.file.buffer
  });

  return res.json(result);
});

invoicesRouter.post("/analyze-sample", async (req, res) => {
  const parsed = samplePayloadSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Invalid sample payload.",
      details: parsed.error.issues
    });
  }

  const sampleId = parsed.data.sampleId;
  const buffer = sampleContent(sampleId);

  const result = await processInvoice({
    originalname: `${sampleId}.txt`,
    mimetype: "text/plain",
    size: buffer.length,
    buffer
  });

  return res.json(result);
});
