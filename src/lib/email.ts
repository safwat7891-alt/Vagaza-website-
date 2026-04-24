import nodemailer from "nodemailer";

let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;

  if (!host || !user || !pass) return null;

  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  return transporter;
}

interface BookingEmailPayload {
  to: string;
  guestName: string;
  propertyName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  total: string;
  reference: string;
}

async function send(options: nodemailer.SendMailOptions) {
  const t = getTransporter();
  if (!t) {
    console.warn("[email] SMTP not configured — skipping send", options.subject);
    return;
  }
  await t.sendMail({
    from: process.env.SMTP_FROM ?? "Vagaza <reservations@vagaza.com>",
    ...options,
  });
}

export async function sendBookingRequestedEmail(p: BookingEmailPayload) {
  const html = `
    <div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;padding:32px;background:#FBF7F1;color:#1C1B18">
      <h1 style="color:#8B6332;margin:0 0 16px">Reservation request received</h1>
      <p>Dear ${p.guestName},</p>
      <p>Thank you for choosing <strong>Vagaza Hospitality</strong>. Your reservation request
      has been received and is pending confirmation by our team.</p>
      <table style="width:100%;margin:24px 0;border-collapse:collapse">
        <tr><td><strong>Reference</strong></td><td>${p.reference}</td></tr>
        <tr><td><strong>Property</strong></td><td>${p.propertyName}</td></tr>
        <tr><td><strong>Check-in</strong></td><td>${p.checkIn}</td></tr>
        <tr><td><strong>Check-out</strong></td><td>${p.checkOut}</td></tr>
        <tr><td><strong>Nights</strong></td><td>${p.nights}</td></tr>
        <tr><td><strong>Total</strong></td><td>${p.total}</td></tr>
      </table>
      <p>Our reservations team will review availability and respond within a few hours.</p>
      <p style="color:#6F4F27;margin-top:32px">Vagaza Hospitality</p>
    </div>`;
  await send({
    to: p.to,
    subject: `Reservation request received — ${p.reference}`,
    html,
  });
  const admin = process.env.ADMIN_NOTIFICATION_EMAIL;
  if (admin) {
    await send({
      to: admin,
      subject: `New booking request — ${p.propertyName} (${p.reference})`,
      html,
    });
  }
}

export async function sendBookingConfirmedEmail(p: BookingEmailPayload) {
  const html = `
    <div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;padding:32px;background:#FBF7F1;color:#1C1B18">
      <h1 style="color:#8B6332;margin:0 0 16px">Reservation confirmed</h1>
      <p>Dear ${p.guestName},</p>
      <p>Your reservation at <strong>${p.propertyName}</strong> is now <strong>confirmed</strong>.
      We look forward to hosting you.</p>
      <table style="width:100%;margin:24px 0;border-collapse:collapse">
        <tr><td><strong>Reference</strong></td><td>${p.reference}</td></tr>
        <tr><td><strong>Check-in</strong></td><td>${p.checkIn}</td></tr>
        <tr><td><strong>Check-out</strong></td><td>${p.checkOut}</td></tr>
        <tr><td><strong>Total</strong></td><td>${p.total}</td></tr>
      </table>
      <p style="color:#6F4F27;margin-top:32px">Vagaza Hospitality</p>
    </div>`;
  await send({
    to: p.to,
    subject: `Reservation confirmed — ${p.reference}`,
    html,
  });
}
