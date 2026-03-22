import express from "express";
import axios from "axios";
import Joi from "joi";
import cfg from "../config.js";
import { badRequest, serverError } from "../errors.js";

const router = express.Router();

const schema = Joi.object({
  prompt: Joi.string().min(1).required(),
  format: Joi.string().valid("text", "json").default("text"),
});

router.post("/query", async (req, res, next) => {
  const { error, value } = schema.validate(req.body);
  if (error) return next(badRequest("Invalid medical query", error.details));

  try {
    const payload = {
      prompt: value.prompt,
      user: req.user
    };
    const url = `${cfg.llm.url}/api/llm/query`;
    console.log(`[RAG DEBUG] Sending to AI Node: ${url} (Role: ${req.user?.role})`);
    
    const response = await axios.post(url, payload, { timeout: cfg.llm.timeout });
    res.json({
      ...response.data,
      trace_id: response.data?.trace_id,
    });
  } catch (err) {
    console.error(`[RAG ERROR] AI Node connection failed: ${err.message}`);
    return next(serverError(err.message || "Medical LLM service unavailable"));
  }
});

export default router;
