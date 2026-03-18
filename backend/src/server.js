import express from "express";
import morgan from "morgan";
import helmet from "helmet";
import jwt from "jsonwebtoken";
import client from "prom-client";
import cfg from "./config.js";
import logger from "./logger.js";
import authRoute from "./routes/auth.js";
import llmRoute from "./routes/llm.js";
import statsRoute from "./routes/stats.js";
import { HttpError, notFound } from "./errors.js";
import { mongoClient } from "./config.js";

const app = express();

app.use(helmet());
app.use(express.json({ limit: "2mb" }));
app.use(
  morgan("combined", {
    stream: { write: (msg) => logger.info(msg.trim()) },
    skip: () => cfg.env === "test",
  })
);

// Prometheus registration
const register = new client.Registry();
client.collectDefaultMetrics({ register });

// Custom Clinic Metrics
const revenueMetric = new client.Gauge({
  name: 'clinic_revenue_total',
  help: 'Total revenue processed by the clinic',
  registers: [register]
});

const efficiencyMetric = new client.Gauge({
  name: 'clinic_efficiency_score',
  help: 'Average clinical efficiency score',
  registers: [register]
});

const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'path', 'status'],
  registers: [register]
});

app.use((req, res, next) => {
  const end = httpRequestDuration.startTimer();
  res.on('finish', () => {
    end({ method: req.method, path: req.route?.path || req.path, status: res.statusCode });
  });
  next();
});

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", cfg.clientOrigin || "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

app.get("/healthz", (_req, res) => res.json({ status: "ok", service: "healthcare-backend" }));
app.get("/metrics", async (_req, res) => {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
});

app.use("/api/auth", authRoute);
app.use("/api/stats", (req, res, next) => {
  req.revenueMetric = revenueMetric;
  req.efficiencyMetric = efficiencyMetric;
  next();
}, statsRoute);
app.use("/api/llm", (req, _res, next) => {
  const auth = req.headers.authorization || "";
  if (!auth.startsWith("Bearer ")) return next(new HttpError(401, "Medical ID Missing"));
  try {
    jwt.verify(auth.replace("Bearer ", ""), cfg.jwtSecret);
    next();
  } catch {
    next(new HttpError(401, "Invalid Health Credentials"));
  }
}, llmRoute);

app.use((_req, _res, next) => next(notFound()));

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  res.status(status).json({ error: err.message, details: err.details });
});

app.listen(cfg.apiPort, async () => {
  try {
    await mongoClient.connect();
    logger.info("Connected to Healthcare MongoDB");
  } catch (err) {
    logger.error("Failed to connect to Healthcare MongoDB", err);
  }
  logger.info({ port: cfg.apiPort }, "Health Security Layer running");

  // Background Metrics Update
  async function updateMetrics() {
    try {
      const db = mongoClient.db("healthcaredemo");
      const collection = db.collection("records");
      const revenueStats = await collection.aggregate([
        { $group: { _id: null, total: { $sum: "$revenue" }, avgEfficiency: { $avg: "$efficiency_score" } } }
      ]).toArray();
      
      const totalRevenue = revenueStats[0]?.total || 0;
      const avgEfficiency = Math.round(revenueStats[0]?.avgEfficiency || 0);

      revenueMetric.set(totalRevenue);
      efficiencyMetric.set(avgEfficiency);
    } catch (err) {
      logger.error("Failed to update background metrics", err);
    }
  }

  // Run on startup and then every 30s
  updateMetrics();
  setInterval(updateMetrics, 30000);
});
