import { getEnv } from "./env.server";

export interface EmailSendResult {
  sent: boolean;
  messageId?: string;
  error?: string;
}

interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  fromName: string;
  toEmail: string;
}

async function getSmtpConfig(): Promise<SmtpConfig | null> {
  if (typeof window !== "undefined") return null;

  const user = await getEnv("SMTP_USER");
  const pass = await getEnv("SMTP_PASS");
  if (!user || !pass) {
    console.warn("[EMAIL] SMTP_USER or SMTP_PASS is not configured in environment.");
    return null;
  }

  const host = (await getEnv("SMTP_HOST")) || "smtp.zoho.com";
  const portRaw = (await getEnv("SMTP_PORT")) || "465";
  const port = Number(portRaw) || 465;
  const secureEnv = await getEnv("SMTP_SECURE");
  const secure = secureEnv !== undefined ? secureEnv.toLowerCase() === "true" : port === 465;
  const fromName = (await getEnv("SMTP_FROM_NAME")) || "M3 Rental Houston";
  const toEmail = (await getEnv("NOTIFICATION_EMAIL")) || user;

  return { host, port, secure, user, pass, fromName, toEmail };
}

function escapeHtml(value: string | number | boolean | null | undefined): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isRealReplyToEmail(email?: string): boolean {
  if (!email) return false;
  const trimmed = email.trim().toLowerCase();
  if (!trimmed || trimmed === "inquiry@m3rental.com") return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

function renderEmailShell(opts: {
  badge: string;
  title: string;
  subtitle: string;
  rows: Array<{ label: string; value: string }>;
  notesLabel?: string | undefined;
  notes?: string | undefined;
  footerNote?: string | undefined;
}): string {
  const rowsHtml = opts.rows
    .filter((r) => r.value.trim().length > 0)
    .map(
      (r) => `
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.04em;width:36%;vertical-align:top;">
            ${escapeHtml(r.label)}
          </td>
          <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:14px;font-weight:600;color:#0f172a;vertical-align:top;word-break:break-word;">
            ${escapeHtml(r.value)}
          </td>
        </tr>`,
    )
    .join("");

  const notesHtml = opts.notes?.trim()
    ? `
      <div style="margin-top:20px;padding:14px 16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
        <div style="font-size:11px;font-weight:800;color:#64748b;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:6px;">
          ${escapeHtml(opts.notesLabel || "Message / Additional Notes")}
        </div>
        <div style="font-size:14px;color:#1e293b;line-height:1.6;white-space:pre-line;">
          ${escapeHtml(opts.notes.trim())}
        </div>
      </div>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:24px 12px;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 6px 24px rgba(15,23,42,0.06);">
    <div style="background:linear-gradient(135deg,#061220 0%,#0040DD 100%);padding:24px 28px;color:#ffffff;">
      <div style="display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,0.16);font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:10px;">
        ${escapeHtml(opts.badge)}
      </div>
      <h1 style="margin:0;font-size:22px;line-height:1.25;font-weight:800;color:#ffffff;">
        ${escapeHtml(opts.title)}
      </h1>
      <p style="margin:6px 0 0;font-size:13px;color:#cbd5e1;">
        ${escapeHtml(opts.subtitle)}
      </p>
    </div>

    <div style="padding:24px 28px;">
      <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      ${notesHtml}

      <p style="margin:22px 0 0;font-size:12px;color:#64748b;line-height:1.5;">
        ${escapeHtml(
          opts.footerNote ||
            "This submission has also been saved to your M3 Rental Admin Dashboard.",
        )}
      </p>
    </div>
  </div>
</body>
</html>`;
}

export async function sendNotificationEmail(params: {
  subject: string;
  html: string;
  text: string;
  replyTo?: string | undefined;
}): Promise<EmailSendResult> {
  if (typeof window !== "undefined") {
    return { sent: false, error: "Server-only operation" };
  }

  const config = await getSmtpConfig();
  if (!config) {
    return { sent: false, error: "SMTP credentials not configured" };
  }

  try {
    const nodemailer = await import("nodemailer");
    const transporter = nodemailer.default.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: {
        user: config.user,
        pass: config.pass,
      },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });

    const info = await transporter.sendMail({
      from: `"${config.fromName}" <${config.user}>`,
      to: config.toEmail,
      subject: params.subject,
      text: params.text,
      html: params.html,
      ...(isRealReplyToEmail(params.replyTo) ? { replyTo: params.replyTo!.trim() } : {}),
    });

    console.log(`[EMAIL] Sent "${params.subject}" to ${config.toEmail} (id: ${info.messageId})`);
    return { sent: true, messageId: info.messageId };
  } catch (err: any) {
    console.error("[EMAIL] Failed to send notification email:", err?.message || err);
    return { sent: false, error: err?.message || "SMTP send error" };
  }
}

export async function sendInquiryNotificationEmail(input: {
  id: string;
  sourceLabel: string;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  company?: string | undefined;
  subject: string;
  equipmentRequested?: string | undefined;
  rentalDuration?: string | undefined;
  startDate?: string | undefined;
  jobsiteLocation?: string | undefined;
  operatorRequired?: boolean | undefined;
  notes?: string | undefined;
  submittedAt: string;
}): Promise<EmailSendResult> {
  const rows: Array<{ label: string; value: string }> = [
    { label: "Submission ID", value: input.id },
    { label: "Form Source", value: input.sourceLabel },
    { label: "Visitor Name", value: input.senderName },
    { label: "Phone Number", value: input.senderPhone },
    {
      label: "Email Address",
      value: isRealReplyToEmail(input.senderEmail) ? input.senderEmail : "Not provided",
    },
    ...(input.company ? [{ label: "Company", value: input.company }] : []),
    ...(input.equipmentRequested ? [{ label: "Equipment Needed", value: input.equipmentRequested }] : []),
    ...(input.startDate ? [{ label: "Start Date", value: input.startDate }] : []),
    ...(input.rentalDuration ? [{ label: "Rental Duration", value: input.rentalDuration }] : []),
    ...(input.jobsiteLocation ? [{ label: "Jobsite / Pickup", value: input.jobsiteLocation }] : []),
    ...(input.operatorRequired !== undefined
      ? [
          {
            label: "Operator Option",
            value: input.operatorRequired ? "Certified Operator / Driver Requested" : "Self-Operated",
          },
        ]
      : []),
    { label: "Submitted At", value: new Date(input.submittedAt).toLocaleString("en-US", { timeZone: "America/Chicago" }) + " (CT)" },
  ];

  const text = [
    `New Website Form Submission — ${input.sourceLabel}`,
    `--------------------------------------------------`,
    ...rows.map((r) => `${r.label}: ${r.value}`),
    ...(input.notes?.trim() ? ["", "Message / Notes:", input.notes.trim()] : []),
    "",
    "View in Admin Dashboard: /dashboard/inbox",
  ].join("\n");

  const html = renderEmailShell({
    badge: input.sourceLabel,
    title: `New Inquiry from ${input.senderName}`,
    subtitle: input.subject,
    rows,
    notesLabel: "Visitor Notes & Requirements",
    notes: input.notes,
    footerNote:
      "Logged in your M3 Rental Dashboard under Dispatch Inbox (/dashboard/inbox). Reply directly to this email to contact the visitor.",
  });

  return sendNotificationEmail({
    subject: `[M3 Rental] ${input.sourceLabel}: ${input.senderName}${input.equipmentRequested ? ` — ${input.equipmentRequested}` : ""}`,
    text,
    html,
    replyTo: input.senderEmail,
  });
}

export async function sendBookingNotificationEmail(input: {
  id: string;
  vehicleName: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerAddress: string;
  customerNotes?: string | undefined;
  pickupDate: string;
  returnDate: string;
  rentalDays: number;
  dailyRate: number;
  totalAmount: number;
  paymentMethod: string;
  operationMode?: string | undefined;
  paymentScreenshot?: string | undefined;
  governmentId?: string | undefined;
  createdAt: string;
}): Promise<EmailSendResult> {
  const rows: Array<{ label: string; value: string }> = [
    { label: "Booking Ref", value: input.id },
    { label: "Equipment / Vehicle", value: input.vehicleName },
    { label: "Customer Name", value: input.customerName },
    { label: "Phone Number", value: input.customerPhone },
    { label: "Email Address", value: input.customerEmail },
    { label: "Address", value: input.customerAddress },
    { label: "Rental Dates", value: `${input.pickupDate} to ${input.returnDate} (${input.rentalDays} day${input.rentalDays === 1 ? "" : "s"})` },
    { label: "Rate & Total", value: `$${input.totalAmount.toLocaleString()} ($${input.dailyRate}/day)` },
    { label: "Payment Method", value: input.paymentMethod.toUpperCase() },
    { label: "Operation Mode", value: input.operationMode === "operator" ? "With Certified Operator" : "Self-Operated" },
    ...(input.paymentScreenshot && input.paymentScreenshot.startsWith("http")
      ? [{ label: "Payment Proof", value: input.paymentScreenshot }]
      : []),
    ...(input.governmentId && input.governmentId.startsWith("http")
      ? [{ label: "Government ID", value: input.governmentId }]
      : []),
    { label: "Submitted At", value: new Date(input.createdAt).toLocaleString("en-US", { timeZone: "America/Chicago" }) + " (CT)" },
  ];

  const text = [
    `New Rental Booking #${input.id}`,
    `--------------------------------------------------`,
    ...rows.map((r) => `${r.label}: ${r.value}`),
    ...(input.customerNotes?.trim() ? ["", "Customer Notes:", input.customerNotes.trim()] : []),
    "",
    "Review and approve in Admin Dashboard: /dashboard/bookings",
  ].join("\n");

  const html = renderEmailShell({
    badge: "New Rental Booking",
    title: `Booking #${input.id} — ${input.vehicleName}`,
    subtitle: `${input.customerName} • $${input.totalAmount.toLocaleString()} via ${input.paymentMethod.toUpperCase()}`,
    rows,
    notesLabel: "Customer Notes & Fulfillment",
    notes: input.customerNotes,
    footerNote:
      "Saved in your M3 Rental Dashboard under Rental Bookings (/dashboard/bookings) for verification and approval.",
  });

  return sendNotificationEmail({
    subject: `[M3 Rental] New Booking #${input.id} — ${input.vehicleName} ($${input.totalAmount})`,
    text,
    html,
    replyTo: input.customerEmail,
  });
}

export async function sendSellListingNotificationEmail(input: {
  id: string;
  title: string;
  category: string;
  condition: string;
  askingPrice: number;
  negotiable: boolean;
  location: string;
  make?: string | undefined;
  model?: string | undefined;
  year?: string | undefined;
  usage?: string | undefined;
  serialNumber?: string | undefined;
  description: string;
  sellerName: string;
  sellerPhone: string;
  sellerEmail: string;
  sellerCompany?: string | undefined;
  preferredContact: string;
  bestTime?: string | undefined;
  imageUrls: string[];
  createdAt: string;
}): Promise<EmailSendResult> {
  const specLine = [input.year, input.make, input.model].filter(Boolean).join(" ");
  const rows: Array<{ label: string; value: string }> = [
    { label: "Listing ID", value: input.id },
    { label: "Equipment Title", value: input.title },
    { label: "Category", value: input.category },
    ...(specLine ? [{ label: "Year / Make / Model", value: specLine }] : []),
    { label: "Condition", value: input.condition },
    ...(input.usage ? [{ label: "Hours / Mileage", value: input.usage }] : []),
    ...(input.serialNumber ? [{ label: "VIN / Serial", value: input.serialNumber }] : []),
    {
      label: "Asking Price",
      value: `$${input.askingPrice.toLocaleString()}${input.negotiable ? " (Negotiable)" : " (Firm)"}`,
    },
    { label: "Location", value: input.location },
    { label: "Seller Name", value: input.sellerName },
    { label: "Seller Phone", value: input.sellerPhone },
    { label: "Seller Email", value: input.sellerEmail },
    ...(input.sellerCompany ? [{ label: "Company", value: input.sellerCompany }] : []),
    { label: "Preferred Contact", value: input.preferredContact },
    ...(input.bestTime ? [{ label: "Best Time", value: input.bestTime }] : []),
    { label: "Photos Uploaded", value: `${input.imageUrls.length} photo${input.imageUrls.length === 1 ? "" : "s"}` },
    { label: "Submitted At", value: new Date(input.createdAt).toLocaleString("en-US", { timeZone: "America/Chicago" }) + " (CT)" },
  ];

  const text = [
    `New Equipment Sell Offer #${input.id}`,
    `--------------------------------------------------`,
    ...rows.map((r) => `${r.label}: ${r.value}`),
    "",
    "Description:",
    input.description,
    ...(input.imageUrls.length > 0 ? ["", "Photo URLs:", ...input.imageUrls] : []),
    "",
    "Review in Admin Dashboard: /dashboard/sell-requests",
  ].join("\n");

  const html = renderEmailShell({
    badge: "Sell Equipment Submission",
    title: `${input.title} — $${input.askingPrice.toLocaleString()}`,
    subtitle: `Submitted by ${input.sellerName} (${input.location})`,
    rows,
    notesLabel: "Equipment Description",
    notes: input.description,
    footerNote:
      "Saved in your M3 Rental Dashboard under Sell & Acquisitions (/dashboard/sell-requests).",
  });

  return sendNotificationEmail({
    subject: `[M3 Rental] Sell Offer #${input.id}: ${input.title} ($${input.askingPrice.toLocaleString()})`,
    text,
    html,
    replyTo: input.sellerEmail,
  });
}
