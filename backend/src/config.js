import dotenv from "dotenv";
import { MongoClient } from "mongodb";
dotenv.config();

export default {
  env: process.env.APP_ENV || "local",
  apiPort: process.env.API_PORT || 8082,
  clientOrigin: process.env.CLIENT_ORIGIN || "*",
  jwtSecret: process.env.JWT_SECRET || "changeme-hc-jwt",
  logLevel: process.env.LOG_LEVEL || "INFO",
  llm: {
    url: process.env.LLM_SERVICE_URL || "http://healthcare-llm:8100",
    timeout: parseInt(process.env.LLM_TIMEOUT_S || "60") * 1000,
  },
  mongoUrl: process.env.MONGO_URL || "mongodb://healthcare-mongo:27017/healthcaredemo",
};

export const mongoClient = new MongoClient(process.env.MONGO_URL || "mongodb://healthcare-mongo:27017/healthcaredemo");
export const readOnlyMongoClient = new MongoClient(process.env.MONGO_READ_URL || "mongodb://clinical_reader:read_only_pass@healthcare-mongo:27017/healthcaredemo");
