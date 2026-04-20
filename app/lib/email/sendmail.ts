import nodemailer from 'nodemailer';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

let transporter: nodemailer.Transporter | null = null;

/**
 * Get or create email transporter
 */
function getTransporter(): nodemailer.Transporter {
  if (!transporter) {
    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = process.env.SMTP_PORT;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    if (!smtpHost || !smtpPort || !smtpUser || !smtpPass) {
      throw new Error(
        'Missing SMTP configuration: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS'
      );
    }

    transporter = nodemailer.createTransport({
      host: smtpHost,
      port: parseInt(smtpPort, 10),
      secure: parseInt(smtpPort, 10) === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
  }

  return transporter;
}

/**
 * Send an email
 */
export async function sendEmail(options: EmailOptions): Promise<void> {
  try {
    const transporter = getTransporter();
    const fromEmail = process.env.SMTP_FROM || 'noreply@blockengine.local';

    await transporter.sendMail({
      from: fromEmail,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });

    console.log(`Email sent to ${options.to}`);
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}

/**
 * Generate email validation email HTML
 */
export function generateValidationEmailHtml(
  email: string,
  validationToken: string
): string {
  const validationUrl = `${process.env.APP_URL || 'http://localhost:3000'}/auth/validate?token=${validationToken}`;

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: system-ui, sans-serif; color: #333; }
          .container { max-width: 500px; margin: 0 auto; padding: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .content { background: #f8fafc; padding: 20px; border-radius: 8px; }
          .button { background: #2563eb; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; display: inline-block; margin-top: 20px; }
          .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #94a3b8; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to BlockEngine</h1>
          </div>
          <div class="content">
            <p>Hi ${email.split('@')[0]},</p>
            <p>Thank you for registering with BlockEngine. Please verify your email address to activate your account.</p>
            <a href="${validationUrl}" class="button">Verify Email Address</a>
            <p style="margin-top: 20px; font-size: 14px; color: #64748b;">
              If the button above doesn't work, copy and paste this link into your browser:
            </p>
            <p style="word-break: break-all; font-size: 12px; color: #64748b;">
              ${validationUrl}
            </p>
            <p style="margin-top: 20px; font-size: 12px; color: #64748b;">
              This link expires in 24 hours.
            </p>
          </div>
          <div class="footer">
            <p>© 2026 BlockEngine. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}
