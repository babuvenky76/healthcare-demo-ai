import express from "express";
import jwt from "jsonwebtoken";
import cfg from "../config.js";

const router = express.Router();

router.post("/login", (req, res) => {
  const { email, password } = req.body;
  
  const users = [
    { email: "dr.heart@hospital.com", password: "password123", role: "physician", name: "Dr. Heart" },
    { email: "mahesh@hospital.com", password: "password123", role: "patient", patient_id: "CH-MAH-001", name: "Mahesh" },
    { email: "doctor@health.demo", password: "doctor-pass", role: "physician", name: "Demo Physician" }
  ];

  const user = users.find(u => u.email === email && u.password === password);
  
  if (user) {
    const access_token = jwt.sign(
      { sub: user.email, name: user.name, role: user.role, patient_id: user.patient_id }, 
      cfg.jwtSecret, 
      { expiresIn: "8h" }
    );
    return res.json({ access_token, user: { name: user.name, role: user.role } });
  }
  
  return res.status(401).json({ error: "Unauthorized Clinic Access" });
});

export default router;
