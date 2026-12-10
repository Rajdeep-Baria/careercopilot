const nodemailer = require('nodemailer');

let transporter = null;

/**
 * Initialize or retrieve nodemailer transporter
 */
const getTransporter = () => {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (user && pass) {
    if (host && (host.toLowerCase().includes('gmail') || process.env.SMTP_SERVICE === 'gmail')) {
      transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user, pass }
      });
    } else if (host) {
      const port = parseInt(process.env.SMTP_PORT || '587', 10);
      transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass }
      });
    }
  }

  return transporter;
};

/**
 * Send 6-Digit Email Verification OTP
 *
 * @param {Object} options
 * @param {string} options.to - Recipient email
 * @param {string} options.name - Recipient name
 * @param {string} options.otp - 6-digit OTP string
 */
const sendOtpEmail = async ({ to, name, otp }) => {
  const mailer = getTransporter();
  const from = process.env.EMAIL_FROM || '"CareerCopilot" <no-reply@careercopilot.com>';

  const subject = `Your CareerCopilot Verification Code: ${otp}`;
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Email Verification</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f9fafb; margin: 0; padding: 24px; color: #111827; }
        .container { max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e5e7eb; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); }
        .header { background: #0f172a; padding: 32px 24px; text-align: center; }
        .logo { font-size: 22px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px; }
        .logo span { color: #10b981; }
        .content { padding: 32px 24px; }
        .title { font-size: 20px; font-weight: 700; margin-bottom: 12px; color: #0f172a; }
        .greeting { font-size: 15px; color: #475569; margin-bottom: 24px; line-height: 1.5; }
        .otp-box { background: #f8fafc; border: 2px dashed #cbd5e1; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0; }
        .otp-code { font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #0f172a; font-family: monospace; }
        .timer-note { font-size: 13px; color: #64748b; margin-top: 8px; }
        .footer { padding: 20px 24px; background: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #94a3b8; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">Career<span>Copilot</span></div>
        </div>
        <div class="content">
          <div class="title">Verify Your Email Address</div>
          <p class="greeting">Hi ${name || 'there'},<br>Thank you for signing up for CareerCopilot. Please use the verification code below to activate your account and access your copilot dashboard.</p>
          
          <div class="otp-box">
            <div class="otp-code">${otp}</div>
            <div class="timer-note">Code expires in 10 minutes</div>
          </div>

          <p style="font-size: 13px; color: #64748b; line-height: 1.5;">
            If you did not request this verification code, you can safely ignore this email. Someone may have typed your email address by mistake.
          </p>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} CareerCopilot AI Inc. All rights reserved.
        </div>
      </div>
    </body>
    </html>
  `;

  if (mailer) {
    try {
      await mailer.sendMail({
        from,
        to,
        subject,
        html,
        text: `Your CareerCopilot verification code is: ${otp}. It expires in 10 minutes.`
      });
      return { delivered: true, simulated: false };
    } catch (err) {
      console.error('[EMAIL ERROR] Failed to send email via SMTP:', err.message);
      // Fallback to console log in case of SMTP connection issues
      logConsoleOtp(to, otp);
      return { delivered: true, simulated: true, error: err.message };
    }
  } else {
    // Development / Local console fallback
    logConsoleOtp(to, otp);
    return { delivered: true, simulated: true };
  }
};

/**
 * Send Password Reset Email with Token Link
 */
const sendPasswordResetEmail = async ({ to, name, resetToken, clientUrl }) => {
  const mailer = getTransporter();
  const from = process.env.EMAIL_FROM || '"CareerCopilot" <no-reply@careercopilot.com>';
  const vercelOrigin = process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : '';
  const baseUrl = (clientUrl || process.env.CLIENT_URL || vercelOrigin || 'http://localhost:5173').replace(/\/+$/, '');
  const resetLink = `${baseUrl}/reset-password?token=${resetToken}`;

  const subject = 'Reset Your CareerCopilot Password';
  const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"><title>Reset Password</title></head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f9fafb; margin: 0; padding: 24px; color: #111827;">
      <div style="max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e5e7eb; padding: 32px 24px;">
        <h2 style="font-size: 20px; font-weight: 700; margin-bottom: 12px; color: #0f172a;">Password Reset Request</h2>
        <p style="font-size: 15px; color: #475569; line-height: 1.5;">Hi ${name || 'there'},<br>We received a request to reset your CareerCopilot account password. Click the button below to choose a new password. This link is single-use and will expire in 1 hour.</p>
        <div style="margin: 24px 0; text-align: center;">
          <a href="${resetLink}" style="background-color: #10b981; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">Reset Password</a>
        </div>
        <p style="font-size: 13px; color: #64748b; line-height: 1.5;">If you did not request a password reset, please ignore this email. Your password will remain unchanged.</p>
      </div>
    </body>
    </html>
  `;

  if (mailer) {
    try {
      await mailer.sendMail({
        from,
        to,
        subject,
        html,
        text: `Reset your password by visiting: ${resetLink}. This link expires in 1 hour.`
      });
      return { delivered: true, simulated: false };
    } catch (err) {
      console.error('[EMAIL ERROR] Failed to send password reset email via SMTP:', err.message);
      return { delivered: true, simulated: true, error: err.message };
    }
  } else {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[RESET EMAIL SIMULATOR] Recipient: ${to}, Reset Link: ${resetLink}`);
    }
    return { delivered: true, simulated: true };
  }
};

/**
 * Log OTP to server console with formatted box for immediate development testing
 */
const logConsoleOtp = (to, otp) => {
  if (process.env.NODE_ENV === 'production') {
    return; // Never leak OTP to stdout in production
  }
  console.log('\n┌────────────────────────────────────────────────────────┐');
  console.log('│         CAREERCOPILOT EMAIL OTP SIMULATOR              │');
  console.log('├────────────────────────────────────────────────────────┤');
  console.log(`│ RECIPIENT:  ${to.padEnd(42)} │`);
  console.log(`│ OTP CODE:   \x1b[32m\x1b[1m${otp}\x1b[0m                                   │`);
  console.log('│ EXPIRES IN: 10 minutes                                 │');
  console.log('└────────────────────────────────────────────────────────┘\n');
};

module.exports = {
  sendOtpEmail,
  sendPasswordResetEmail
};

