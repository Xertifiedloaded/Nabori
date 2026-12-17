import nodemailer from 'nodemailer';
import { env } from '../config/env';

const transporter = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: env.SMTP_USER
        ? { user: env.SMTP_USER, pass: env.SMTP_PASS }
        : undefined,
    })
  : null;
export const sendOtpEmail = async (
  email: string,
  code: string,
  purpose: string,
) => {
  if (!transporter) {
    if (env.NODE_ENV !== 'production')
      console.info(`Development OTP for ${email}: ${code}`);
    return;
  }
  await transporter.sendMail({
    from: env.SMTP_FROM,
    to: email,
    subject: 'Your Nabori verification code',
    text: `Your ${purpose} code is ${code}. It expires in ${env.OTP_TTL_MINUTES} minutes.`,
  });
};
