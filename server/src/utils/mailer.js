import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

let transporter = null;

const initTransporter = () => {
  if (transporter) return transporter;
  
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  transporter.verify()
    .then(() => console.log('Email transporter ready'))
    .catch((err) => console.error('Email transporter error:', err.message));

  return transporter;
};

const emailTemplate = (title, content) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #1A365D; color: white; padding: 20px; text-align: center; }
    .content { padding: 30px 20px; background: #f8f9fa; }
    .button { display: inline-block; padding: 12px 30px; background: #2563EB; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header"><h1>${title}</h1></div>
    <div class="content">${content}</div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} CareerPilot. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;

export const sendVerificationEmail = async (to, verifyUrl) => {
  try {
    const t = initTransporter();
    await t.sendMail({
      from: process.env.MAIL_FROM || 'CareerPilot <noreply@careerpilot.com>',
      to,
      subject: 'Verify your CareerPilot account',
      html: emailTemplate('Welcome to CareerPilot!', `
        <p>Thank you for registering with CareerPilot.</p>
        <p>Please verify your email address by clicking the button below:</p>
        <p style="text-align: center;">
          <a href="${verifyUrl}" class="button">Verify Email Address</a>
        </p>
        <p>Or copy and paste this link into your browser:</p>
        <p style="word-break: break-all; color: #2563EB;">${verifyUrl}</p>
        <p>This link will expire in 24 hours.</p>
      `),
    });
    return { success: true };
  } catch (error) {
    console.error('Send verification email error:', error);
    return { success: false, error: error.message };
  }
};

export const sendResetPasswordEmail = async (to, resetUrl) => {
  try {
    const t = initTransporter();
    await t.sendMail({
      from: process.env.MAIL_FROM || 'CareerPilot <noreply@careerpilot.com>',
      to,
      subject: 'Reset your CareerPilot password',
      html: emailTemplate('Password Reset Request', `
        <p>We received a request to reset your CareerPilot password.</p>
        <p style="text-align: center;">
          <a href="${resetUrl}" class="button">Reset Password</a>
        </p>
        <p>Or copy and paste this link into your browser:</p>
        <p style="word-break: break-all; color: #2563EB;">${resetUrl}</p>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
      `),
    });
    return { success: true };
  } catch (error) {
    console.error('Send reset password email error:', error);
    return { success: false, error: error.message };
  }
};
