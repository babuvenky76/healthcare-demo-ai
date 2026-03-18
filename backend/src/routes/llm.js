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
    const response = await axios.post(`${cfg.llm.url}/api/llm/query`, value, { timeout: 1000 * 60 });
    res.json({
      ...response.data,
      trace_id: response.data?.trace_id,
    });
  } catch (err) {
    return next(serverError("Medical LLM service unavailable"));
  }
});

export default router;
