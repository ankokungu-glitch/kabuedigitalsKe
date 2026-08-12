const nodemailer = require("nodemailer");

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE).toLowerCase() === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  return transporter;
}

/**
 * Sends the project-request notification to the business inbox,
 * then a short confirmation to the person who submitted the form.
 */
async function sendProjectRequestEmail(data) {
  const t = getTransporter();

  const summaryHtml = `
    <h2 style="font-family:sans-serif;color:#0B0B10;">New project request — KABU DIGITALS</h2>
    <table style="font-family:sans-serif;font-size:14px;border-collapse:collapse;">
      <tr><td style="padding:4px 12px 4px 0;color:#666;">Name</td><td>${escapeHtml(data.name)}</td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#666;">Business</td><td>${escapeHtml(data.business || "-")}</td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#666;">Email</td><td>${escapeHtml(data.email)}</td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#666;">Phone / WhatsApp</td><td>${escapeHtml(data.phone || "-")}</td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#666;">Service</td><td>${escapeHtml(data.service || "-")}</td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#666;">Budget</td><td>${escapeHtml(data.budget || "-")}</td></tr>
    </table>
    <p style="font-family:sans-serif;font-size:14px;color:#666;margin-top:16px;">Project details:</p>
    <p style="font-family:sans-serif;font-size:14px;white-space:pre-wrap;">${escapeHtml(data.details)}</p>
  `;

  await t.sendMail({
    from: process.env.MAIL_FROM,
    to: process.env.MAIL_TO,
    replyTo: data.email,
    subject: `New Project Request — ${data.name}${data.business ? " (" + data.business + ")" : ""}`,
    html: summaryHtml,
  });

  // Best-effort confirmation email to the visitor — failure here should
  // not fail the whole request, so caller wraps this separately.
  await t.sendMail({
    from: process.env.MAIL_FROM,
    to: data.email,
    subject: "We received your project request — KABU DIGITALS",
    html: `
      <p style="font-family:sans-serif;font-size:14px;">Hi ${escapeHtml(data.name)},</p>
      <p style="font-family:sans-serif;font-size:14px;">
        Thanks for reaching out to KABU DIGITALS. We've received your project
        request and will get back to you shortly.
      </p>
      <p style="font-family:sans-serif;font-size:14px;color:#666;">— KABU DIGITALS</p>
    `,
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

module.exports = { sendProjectRequestEmail };