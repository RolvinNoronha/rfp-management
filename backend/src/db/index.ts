import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema.js";
import {
  DB_HOST,
  DB_PORT,
  DB_USER,
  DB_PASSWORD,
  DB_NAME,
} from "../config/env-config.js";

const pool = new Pool({
  host: DB_HOST || "localhost",
  port: Number(DB_PORT) || 5432,
  user: DB_USER || "postgres",
  password: DB_PASSWORD || "postgres",
  database: DB_NAME || "rfp_management",
  ssl: {
    rejectUnauthorized: false,
  },
});

export const db = drizzle(pool, { schema });
