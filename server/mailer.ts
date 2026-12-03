import nodemailer from 'nodemailer';

export interface InquiryEmailPayload {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  projectType: string;
  description: string;
  budgetRange: string;
  timeline: string;
  referenceLink: string;
}

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

function createTransporter() {
  const port = Number(process.env.SMTP_PORT || '587');
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST!.trim(),
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER!.trim(),
      pass: process.env.SMTP_PASS!.trim(),
    },
  });
}

export async function sendInquiryNotification(
  recipientEmail: string,
  inquiry: InquiryEmailPayload
): Promise<{ sent: boolean; reason?: string }> {
  if (!isSmtpConfigured()) {
    return { sent: false, reason: 'SMTP not configured' };
  }

  const target = (process.env.NOTIFY_TO_EMAIL || recipientEmail).trim();
  const from = (process.env.SMTP_FROM || process.env.SMTP_USER || '').trim();
  if (!target || !from) {
    return { sent: false, reason: 'Missing recipient or sender email' };
  }

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from,
      to: target,
      subject: `New Project Inquiry #${inquiry.id}: ${inquiry.projectType} — ${inquiry.fullName}`,
      text: [
        `New Client Inquiry (#${inquiry.id})`,
        `Name: ${inquiry.fullName}`,
        `Email: ${inquiry.email}`,
        `Phone: ${inquiry.phone || 'Not provided'}`,
        `Project Type: ${inquiry.projectType}`,
        `Budget Range: ${inquiry.budgetRange}`,
        `Timeline: ${inquiry.timeline}`,
        `Reference Link: ${inquiry.referenceLink || 'None'}`,
        ``,
        `Project Description:`,
        inquiry.description,
      ].join('\n'),
    });
    return { sent: true };
  } catch (err) {
    console.error('Failed to send inquiry notification email:', err);
    return { sent: false, reason: 'SMTP delivery error' };
  }
}

export async function sendPasswordResetEmail(
  toEmail: string,
  resetUrl: string
): Promise<{ sent: boolean; reason?: string }> {
  if (!isSmtpConfigured()) {
    return { sent: false, reason: 'SMTP not configured' };
  }

  const from = (process.env.SMTP_FROM || process.env.SMTP_USER || '').trim();
  if (!from) {
    return { sent: false, reason: 'Missing sender email' };
  }

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from,
      to: toEmail,
      subject: 'Lakshya Digital Studio — Admin Password Reset',
      text: [
        'A password reset was requested for your Lakshya Digital Studio Admin account.',
        '',
        `Open this link within 15 minutes to set a new password:`,
        resetUrl,
        '',
        'If you did not request this, you can safely ignore this email.',
      ].join('\n'),
    });
    return { sent: true };
  } catch (err) {
    console.error('Failed to send password reset email:', err);
    return { sent: false, reason: 'SMTP delivery error' };
  }
}
