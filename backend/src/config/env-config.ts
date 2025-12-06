import dotenv from "dotenv";

dotenv.config();

const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL_NAME = process.env.GEMINI_MODEL_NAME;

const AHASEND_SMTP_HOST = process.env.AHASEND_SMTP_HOST;
const AHASEND_SMTP_PORT = process.env.AHASEND_SMTP_PORT;
const AHASEND_SMTP_USER = process.env.AHASEND_SMTP_USER;
const AHASEND_SMTP_PASSWORD = process.env.AHASEND_SMTP_PASSWORD;
const AHASEND_FROM_EMAIL = process.env.AHASEND_FROM_EMAIL;

const DB_HOST = process.env.DB_HOST;
const DB_PORT = process.env.DB_PORT;
const DB_USER = process.env.DB_USER;
const DB_PASSWORD = process.env.DB_PASSWORD;
const DB_NAME = process.env.DB_NAME;

export {
  PORT,
  GEMINI_API_KEY,
  GEMINI_MODEL_NAME,
  AHASEND_SMTP_HOST,
  AHASEND_SMTP_PORT,
  AHASEND_SMTP_USER,
  AHASEND_SMTP_PASSWORD,
  AHASEND_FROM_EMAIL,
  DB_HOST,
  DB_PORT,
  DB_USER,
  DB_PASSWORD,
  DB_NAME,
};
