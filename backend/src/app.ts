import cors from "cors";
import express from "express";
import { healthRouter } from "./routes/health.js";
import { invoicesRouter } from "./routes/invoices.js";

export const app = express();

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/", (_req, res) => {
  res.json({
    service: "Invoice Processing Agent API",
    docs: {
      health: "/api/health",
      analyzeInvoice: "/api/invoices/analyze",
      analyzeSample: "/api/invoices/analyze-sample",
      prompts: "/api/invoices/prompts"
    }
  });
});

app.use("/api/health", healthRouter);
app.use("/api/invoices", invoicesRouter);
