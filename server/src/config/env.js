import dotenv from 'dotenv'

dotenv.config({ quiet: true })

const REQUIRED_VARIABLES = ['MONGO_URI', 'DB_NAME', 'JWT_SECRET']

// Stop at startup with a clear message, instead of failing later in a confusing way
const missing = REQUIRED_VARIABLES.filter((name) => !process.env[name])
if (missing.length > 0) {
  throw new Error(`Missing in .env: ${missing.join(', ')}. Copy .env.example to .env and fill them in.`)
}

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT) || 5000,
  MONGO_URI: process.env.MONGO_URI,
  DB_NAME: process.env.DB_NAME,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  // The address a phone uses to reach this server (your PC's Wi-Fi IP). Photo urls are built from it.
  PUBLIC_BASE_URL: (process.env.PUBLIC_BASE_URL || `http://localhost:${Number(process.env.PORT) || 5000}`).replace(/\/$/, ''), // no slash at the end
  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_PORT: Number(process.env.SMTP_PORT) || undefined,
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASS: process.env.SMTP_PASS,
  EMAIL_FROM: process.env.EMAIL_FROM,
}
