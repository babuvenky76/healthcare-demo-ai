import express from "express";
import jwt from "jsonwebtoken";
import cfg from "../config.js";

const router = express.Router();

router.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Missing identity" });
  if (email === "doctor@health.demo" && password === "doctor-pass") {
    const access_token = jwt.sign({ sub: email, role: "admin" }, cfg.jwtSecret, { expiresIn: "8h" });
    return res.json({ access_token });
  }
  return res.status(401).json({ error: "Unauthorized Health Center Login" });
});

export default router;
