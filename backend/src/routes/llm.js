/**
 * 🏥 Clinical LLM Proxy Controller
 * Role: Handshake between User/Patient sessions and the AI Reasoning Node.
 * Features: Payload validation, Role-propagation, and Error sanitization.
 */

import express from "express";
import axios from "axios";
import Joi from "joi";
import cfg from "../config.js";
import { badRequest, serverError } from "../errors.js";

const router = express.Router();

/**
 * Validates clinical query payload.
 * unknown() allows session metadata to pass through for observability.
 */
const schema = Joi.object({
  prompt: Joi.string().min(1).required(),
  format: Joi.string().default("text"),
}).unknown();

router.post("/query", async (req, res, next) => {
  // 1. Validate Input
  const { error, value } = schema.validate(req.body);
  if (error) {
    console.warn(`[REASONING REJECTED] Malformed query from ${req.user?.email || 'anon'}`);
    return next(badRequest("Invalid clinical query. Please ensure your prompt is descriptive.", error.details));
  }

  try {
    const payload = {
      prompt: value.prompt,
      user: req.user,
      format: value.format
    };

    const url = `${cfg.llm.url}/api/llm/query`;
    console.log(`[REASONING START] Dispatching to ${url} (Role: ${req.user?.role || 'patient'})`);
    
    // 2. Dispatch to AI Node with Session Context
    const aiResponse = await axios.post(url, payload, { 
      timeout: cfg.llm.timeout,
      headers: { 'X-Correlation-ID': req.headers['x-correlation-id'] || Date.now().toString() }
    });

    // 3. Forward Authorized Response
    res.json({
      ...aiResponse.data,
      trace_id: aiResponse.data?.trace_id || 'LOCAL-SYNC',
    });

  } catch (err) {
    const status = err.response?.status || 500;
    const errorMsg = err.response?.data?.result || err.message;

    console.error(`[REASONING CRITICAL] AI Node Failure (${status}): ${errorMsg}`);

    // Map technical errors to user-friendly clinical messages
    if (status === 404) return next(serverError("The Medical Intelligence Node is currently unreachable."));
    if (status === 401) return next(serverError("Unauthorized clinical node access. Session may have expired."));
    
    return next(serverError(`Diagnostic engine unavailable: ${errorMsg}`));
  }
});

export default router;
