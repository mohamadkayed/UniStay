import nodemailer from 'nodemailer'
import { env } from '../config/env.js'

const hasSmtp = env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS

const transporter = hasSmtp
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT || 587,
      secure: env.SMTP_PORT === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    })
  : null

// Without SMTP values in .env (development), the email is printed instead of sent.
// A failed email never fails the request: the account exists, and the user can ask for a new link.
export async function sendEmail({ to, subject, text }) {
  if (!transporter) {
    console.log(`\n--- EMAIL (not sent, no SMTP in .env) ---\nTo: ${to}\nSubject: ${subject}\n${text}\n----------------------------------------\n`)
    return
  }

  try {
    await transporter.sendMail({ from: env.EMAIL_FROM || env.SMTP_USER, to, subject, text })
  } catch (error) {
    console.error(`Could not send the email "${subject}": ${error.message}`)
  }
}
