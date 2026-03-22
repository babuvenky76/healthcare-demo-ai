import express from "express";
import { MongoClient } from "mongodb";

const router = express.Router();

// 🧪 Dynamic Clinical Connection Factory
const getClinicalConnection = (role, email) => {
  let user = "clinical_reader";
  let pass = "read_only_pass";
  
  if (role === "physician") {
    user = "doctor_user";
    pass = "doctor_pass";
  } else if (email === "mahesh@hospital.com") {
    user = "mahesh";
    pass = "password123";
  }

  const uri = `mongodb://${user}:${pass}@healthcare-mongo:27017/healthcaredemo`;
  console.log(`[DB AUTH] Establishing session for ${email} (${role}) as dbUser: ${user}`);
  return new MongoClient(uri);
};

router.get("/patient/:id", async (req, res) => {
  const role = req.headers["x-user-role"];
  const email = req.headers["x-user-email"];
  const client = getClinicalConnection(role, email);
  
  try {
    await client.connect();
    const db = client.db("healthcaredemo");
    const { id } = req.params;
    
    console.log(`[DB TRACE] Patient Query for ${id} by ${email}`);
    
    // Patients see their isolated view, Physicians see the root records
    const collection = (role === "physician") ? db.collection("records") : db.collection("mahesh_view");
    const records = await collection.find({ patient_id: id }).sort({ date: -1 }).toArray();
    
    res.json({
      patient_id: id,
      total_records: records.length,
      recent_records: records
    });
  } catch (err) {
    console.error(`[DB ERROR] Clinical session failed for ${email}: ${err.message}`);
    res.status(500).json({ error: "Failed to fetch patient records" });
  } finally {
    await client.close();
  }
});

router.get("/", async (req, res) => {
  const role = req.headers["x-user-role"];
  const email = req.headers["x-user-email"];
  const client = getClinicalConnection(role, email);

  try {
    await client.connect();
    const db = client.db("healthcaredemo");
    const collection = (role === "physician") ? db.collection("records") : db.collection("mahesh_view");
    
    const count = await collection.countDocuments();
    const records = await collection.find({}).sort({ date: -1 }).limit(10).toArray();
    
    console.log(`[DB TRACE] Overview Fetch (Role: ${role}) - Found: ${count} records`);

    // Aggregate revenue (only physicians see meaningful revenue)
    const revenueStats = await collection.aggregate([
      { $group: { _id: null, total: { $sum: "$revenue" }, avgEfficiency: { $avg: "$efficiency_score" } } }
    ]).toArray();
    
    const totalRevenue = revenueStats[0]?.total || 0;
    const avgEfficiency = Math.round(revenueStats[0]?.avgEfficiency || 0);

    // Aggregated masking for patient privacy
    const processedRecords = records.map(r => {
      if (role !== "physician" && r.name && r.patient_id !== email.split('@')[0].toUpperCase()) {
         return { ...r, name: r.name.charAt(0) + "****" + r.name.charAt(r.name.length - 1) };
      }
      return r;
    });

    res.json({
      total_records: count,
      total_revenue: totalRevenue,
      avg_efficiency: avgEfficiency,
      recent_records: processedRecords
    });
  } catch (err) {
    console.error(`[DB ERROR] Overview session failed: ${err.message}`);
    res.status(500).json({ error: "Failed to fetch clinic statistics" });
  } finally {
    await client.close();
  }
});

export default router;
