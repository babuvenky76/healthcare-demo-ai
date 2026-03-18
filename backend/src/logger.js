import pino from "pino";
import cfg from "./config.js";

const logger = pino({
  level: (cfg.logLevel || "INFO").toLowerCase(),
  transport:
    cfg.env === "local"
      ? { target: "pino-pretty", options: { colorize: true, translateTime: "SYS:standard" } }
      : undefined,
});

export default logger;
