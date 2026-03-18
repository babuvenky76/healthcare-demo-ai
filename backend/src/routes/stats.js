import express from "express";
import { mongoClient } from "../config.js";

const router = express.Router();

router.get("/stats", async (req, res) => {
  try {
    const db = mongoClient.db("healthcaredemo");
    const collection = db.collection("records");
    
    const count = await collection.countDocuments();
    const records = await collection.find({}).sort({ date: -1 }).limit(10).toArray();
    
    // Aggregate revenue
    const revenueStats = await collection.aggregate([
      { $group: { _id: null, total: { $sum: "$revenue" }, avgEfficiency: { $avg: "$efficiency_score" } } }
    ]).toArray();
    
    const totalRevenue = revenueStats[0]?.total || 0;
    const avgEfficiency = Math.round(revenueStats[0]?.avgEfficiency || 0);

    // Update Prometheus metrics if they exist on the request
    if (req.revenueMetric) req.revenueMetric.set(totalRevenue);
    if (req.efficiencyMetric) req.efficiencyMetric.set(avgEfficiency);

    res.json({
      total_records: count,
      total_revenue: totalRevenue,
      avg_efficiency: avgEfficiency,
      recent_records: records
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch clinic statistics" });
  }
});

export default router;
