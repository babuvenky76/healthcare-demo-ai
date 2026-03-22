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
  if (!auth.startsWith("Bearer ")) return next(new HttpError(401, "Please log in to start your secure clinic session."));
  try {
    const decoded = jwt.verify(auth.replace("Bearer ", ""), cfg.jwtSecret);
    req.user = decoded;
    next();
  } catch {
    next(new HttpError(401, "Your medical session has expired. Please log in again to ensure security compliance."));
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
  // Auto-seeding healthcare data
  const seedDatabase = async () => {
    try {
      const db = mongoClient.db("healthcaredemo");

      // Ensure analytical user exists (Least Privilege)
      try { await db.command({ createUser: "clinical_reader", pwd: "read_only_pass", roles: [{ role: "read", db: "healthcaredemo" }] }); } catch (er) { /* already exists */ }
      const collection = db.collection("records");
      
      // Clear existing records to ensure new Chennai data is loaded
      await collection.deleteMany({});
      
      // Clinical PII Masking Utility
      const maskPII = (val) => {
        if (!val || typeof val !== 'string') return val;
        if (val.length <= 2) return val;
        return val.charAt(0) + '*'.repeat(val.length - 2) + val.charAt(val.length - 1);
      };

      logger.info("Initializing Masked Clinical Seed Data...");
      const samples = [
        { date: new Date(), patient_id: "CH-MAH-001", masked_name: maskPII("Mahesh"), age: 52, diagnosis: "Type 2 Diabetes (HbA1c: 8.4)", icd10: "E11.9", revenue: 4500.00, efficiency_score: 85, claim_status: "Accepted" },
        { date: new Date(), patient_id: "CH-PRI-002", masked_name: maskPII("Priya"), age: 34, diagnosis: "Post-Viral Dengue Recovery", icd10: "A90", revenue: 12500.00, efficiency_score: 92, claim_status: "Processing" },
        { date: new Date(), patient_id: "CH-ARJ-003", masked_name: maskPII("Arjun"), age: 68, diagnosis: "Post-CABG Cardiac Rehab", icd10: "Z95.1", revenue: 25000.00, efficiency_score: 98, claim_status: "Accepted" },
        { date: new Date(), patient_id: "CH-ANI-004", masked_name: maskPII("Anitha"), age: 6, diagnosis: "Pediatric Wellness", icd10: "Z76.2", revenue: 1200.00, efficiency_score: 99, claim_status: "Accepted" },
        { date: new Date(), patient_id: "CH-KAV-005", masked_name: maskPII("Kavitha"), age: 45, diagnosis: "Acute Gastroenteritis", icd10: "A09", revenue: 6800.00, efficiency_score: 90, claim_status: "Pending" },
        { date: new Date(), patient_id: "CH-SIV-006", masked_name: maskPII("Siva"), age: 59, diagnosis: "CKD Stage III", icd10: "N18.3", revenue: 8900.00, efficiency_score: 87, claim_status: "Accepted" },
        { date: new Date(), patient_id: "CH-DEE-007", masked_name: maskPII("Deepa"), age: 29, diagnosis: "Asthma Exacerbation", icd10: "J45.901", revenue: 3400.00, efficiency_score: 95, claim_status: "Accepted" },
        { date: new Date(), patient_id: "CH-RAM-008", masked_name: maskPII("Raman"), age: 72, diagnosis: "Knee Osteoarthritis", icd10: "M17.0", revenue: 5600.00, efficiency_score: 88, claim_status: "Processing" },
        { date: new Date(), patient_id: "CH-MEE-009", masked_name: maskPII("Meera"), age: 28, diagnosis: "Antenatal Care", icd10: "Z34.03", revenue: 2400.00, efficiency_score: 96, claim_status: "Accepted" },
        { date: new Date(), patient_id: "CH-GOP-010", masked_name: maskPII("Gopinath"), age: 64, diagnosis: "Ischemic Heart Disease", icd10: "I25.1", revenue: 18500.00, efficiency_score: 94, claim_status: "Accepted" }
      ];
      await collection.insertMany(samples);
      logger.info(`Successfully seeded ${samples.length} clinical records (PII Masked).`);
    } catch (e) {
      logger.error("Seeding failed", e);
    }
  };

  await seedDatabase();
  logger.info({ port: cfg.apiPort }, "Health Security Layer running");

  // Background Metrics Update
  async function updateMetrics() {
    try {
      const db = mongoClient.db("healthcaredemo");

      // Ensure clinical_reader user exists (Least Privilege)
      try { await db.command({ createUser: "clinical_reader", pwd: "read_only_pass", roles: [{ role: "read", db: "healthcaredemo" }] }); } catch (er) {}

      // 🔐 Role-Based MongoDB Access Control
      try { 
        // 1. Doctor Profile: Full facility overview
        await db.command({ 
          createUser: "doctor_user", 
          pwd: "doctor_pass", 
          roles: [{ role: "read", db: "healthcaredemo" }] 
        });

        // 2. Patient Profile: Mahesh View isolation
        await db.createCollection("mahesh_view", {
          viewOn: "records",
          pipeline: [{ $match: { patient_id: "CH-MAH-001" } }]
        });
        await db.command({ 
          createUser: "mahesh", 
          pwd: "password123", 
          roles: [{ role: "read", db: "healthcaredemo", collection: "mahesh_view" }] 
        });

        logger.info("Clinical Database Personas Initialized (Doctor & Mahesh)");
      } catch (er) { /* already exists */ }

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
