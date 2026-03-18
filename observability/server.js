import express from "express";
import pino from "pino";

const log = pino({ level: process.env.LOG_LEVEL || "info" });
const app = express();
app.use(express.json({ limit: "256kb" }));

app.post("/ingest", (req, res) => {
  log.info({ event: req.body }, "trace");
  res.json({ status: "ok" });
});

app.get("/healthz", (_req, res) => res.json({ status: "ok", service: "healthcare-observability" }));

const port = process.env.OBS_PORT || 8200;
app.listen(port, () => log.info({ port }, "healthcare observability up"));
