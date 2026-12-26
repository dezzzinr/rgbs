const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
      char
    ],
  );

const titleCase = (value) =>
  String(value || "Shipment update")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

function messageHtml({ shipment, event, trackingUrl, status, eventTime }) {
  const location = event.location
    ? `<tr><td style="padding:0 0 18px"><div style="color:#708078;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase">Location</div><div style="padding-top:6px;color:#253a32;font-size:15px;line-height:1.5">${escapeHtml(event.location)}</div></td></tr>`
    : "";
  const note = event.public_note
    ? `<tr><td style="padding:0 0 18px"><div style="color:#708078;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase">Update</div><div style="padding-top:6px;color:#253a32;font-size:15px;line-height:1.6">${escapeHtml(event.public_note)}</div></td></tr>`
    : "";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>Shipment update</title>
  </head>
  <body style="margin:0;padding:0;background:#f2f5f1;color:#17352b;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;-webkit-font-smoothing:antialiased">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0">A new tracking milestone is available for shipment ${escapeHtml(shipment.id)}.</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#f2f5f1">
      <tr><td align="center" style="padding:36px 16px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px">
          <tr><td style="padding:0 4px 20px">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
              <td width="38" height="38" align="center" valign="middle" style="width:38px;height:38px;border-radius:12px;background:#176d51;color:#fff;font-size:23px;font-weight:700;line-height:38px">↗</td>
              <td style="padding-left:11px;color:#17352b;font-size:23px;font-weight:750;letter-spacing:-1px">relay<span style="color:#176d51">.</span></td>
            </tr></table>
          </td></tr>
          <tr><td style="padding:34px 36px 32px;background:#fff;border:1px solid #e3e9e3;border-radius:20px;box-shadow:0 8px 30px rgba(24,55,43,.06)">
            <div style="color:#176d51;font-size:11px;font-weight:750;letter-spacing:1.5px;text-transform:uppercase">Shipment update</div>
            <h1 style="margin:10px 0 0;color:#17352b;font-size:30px;font-weight:700;letter-spacing:-1.1px;line-height:1.2">A new milestone,<br>just for you.</h1>
            <p style="margin:14px 0 0;color:#63736b;font-size:15px;line-height:1.65">Hello ${escapeHtml(shipment.recipient)}, here’s the latest on your shipment.</p>

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:26px;background:#f7f9f6;border:1px solid #e6ece6;border-radius:14px">
              <tr><td style="padding:20px 22px 18px">
                <div style="color:#708078;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase">Tracking number</div>
                <div style="padding-top:6px;color:#253a32;font-size:14px;font-weight:650;letter-spacing:.2px;overflow-wrap:anywhere">${escapeHtml(shipment.id)}</div>
                <div style="margin-top:17px;padding-top:16px;border-top:1px solid #e3eae3">
                  <div style="color:#708078;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase">Current status</div>
                  <div style="padding-top:9px"><span style="display:inline-block;padding:7px 11px;border-radius:999px;background:#e7f2ec;color:#176d51;font-size:14px;font-weight:700">${escapeHtml(status)}</span></div>
                </div>
                <div style="padding-top:16px;color:#63736b;font-size:13px;line-height:1.5">${escapeHtml(eventTime)}</div>
              </td></tr>
            </table>

            ${(location || note) ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:22px"><tr><td style="padding:0 2px"><div style="padding-bottom:12px;color:#708078;font-size:11px;font-weight:700;letter-spacing:1.3px;text-transform:uppercase">Milestone details</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${location}${note}</table></td></tr></table>` : ""}

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:26px"><tr><td align="left">
              <a href="${escapeHtml(trackingUrl)}" style="display:inline-block;padding:14px 20px;border-radius:10px;background:#176d51;color:#fff;font-size:14px;font-weight:700;line-height:1.2;text-decoration:none">View shipment tracking&nbsp; <span style="font-size:17px">→</span></a>
            </td></tr></table>
            <p style="margin:16px 0 0;color:#829088;font-size:12px;line-height:1.6">Your tracking link is private. Keep it somewhere safe.</p>
          </td></tr>
          <tr><td align="center" style="padding:22px 12px 0;color:#7d8b83;font-size:12px;line-height:1.7">
            <div style="color:#42584e;font-weight:650">Across borders. Beyond expectations.</div>
            <div style="padding-top:3px">Relay Shipping · Customer shipment update</div>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

export async function sendShipmentUpdate({ shipment, event, origin }) {
  const apiKey = process.env.RELAY_RESEND_API_KEY?.trim();
  const from = process.env.RELAY_EMAIL_FROM?.trim();
  const to = shipment.recipient_email?.trim();
  if (!to) return { status: "skipped", reason: "no_recipient_email" };
  if (!apiKey || !from)
    return { status: "skipped", reason: "email_not_configured" };

  const configuredUrl = process.env.RELAY_PUBLIC_URL?.trim();
  let baseUrl = origin;
  if (configuredUrl) {
    try {
      const url = new URL(configuredUrl);
      if (["http:", "https:"].includes(url.protocol)) baseUrl = url.origin;
    } catch {
      // Use the request origin when the optional URL is malformed.
    }
  }
  const trackingUrl = `${baseUrl}/track?ref=${encodeURIComponent(shipment.tracking_token)}`;
  const status = titleCase(event.status);
  const eventDate = new Date(event.created_at);
  const eventTime = Number.isNaN(eventDate.getTime())
    ? String(event.created_at || "")
    : `${eventDate.toLocaleString("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" })} UTC`;
  const details = [event.location, event.public_note].filter(Boolean);
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `Shipment ${shipment.id}: ${status}`,
      text: `RELAY ↗\nAcross borders. Beyond expectations.\n\nHello ${shipment.recipient},\n\nYour shipment ${shipment.id} has a tracking update: ${status}.\n${eventTime}\n\n${details.join("\n\n")}${details.length ? "\n\n" : ""}Track your shipment: ${trackingUrl}\n\nRelay Shipping`,
      html: messageHtml({ shipment, event, trackingUrl, status, eventTime }),
    }),
  });
  if (!response.ok) {
    console.error("Resend shipment notification failed:", response.status);
    return { status: "failed", reason: "provider_rejected" };
  }
  return { status: "sent" };
}

export async function sendCustomerShipmentEmail({
  shipment,
  recipient,
  subject,
  message,
  includeTrackingLink,
  origin,
}) {
  const apiKey = process.env.RELAY_RESEND_API_KEY?.trim();
  const from = process.env.RELAY_EMAIL_FROM?.trim();
  if (!apiKey || !from)
    return { status: "skipped", reason: "email_not_configured" };

  const configuredUrl = process.env.RELAY_PUBLIC_URL?.trim();
  let baseUrl = origin;
  if (configuredUrl) {
    try {
      const url = new URL(configuredUrl);
      if (["http:", "https:"].includes(url.protocol)) baseUrl = url.origin;
    } catch {
      // Use the request origin when the optional URL is malformed.
    }
  }
  const trackingUrl = `${baseUrl}/track?ref=${encodeURIComponent(shipment.tracking_token)}`;
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");
  const linkBlock = includeTrackingLink
    ? `<p style="margin:23px 0 0"><a href="${escapeHtml(trackingUrl)}" style="display:inline-block;padding:14px 20px;border-radius:10px;background:#176d51;color:#fff;font-size:14px;font-weight:700;line-height:1.2;text-decoration:none">View shipment tracking&nbsp; →</a></p><p style="margin:13px 0 0;color:#829088;font-size:12px;line-height:1.6">Your tracking link is private. Keep it somewhere safe.</p>`
    : "";
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeHtml(subject)}</title></head><body style="margin:0;padding:0;background:#f2f5f1;color:#17352b;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif"><div style="display:none;max-height:0;overflow:hidden;opacity:0">A message from Relay about shipment ${escapeHtml(shipment.id)}.</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f2f5f1"><tr><td align="center" style="padding:36px 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px"><tr><td style="padding:0 4px 20px"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="38" height="38" align="center" valign="middle" style="width:38px;height:38px;border-radius:12px;background:#176d51;color:#fff;font-size:23px;font-weight:700;line-height:38px">↗</td><td style="padding-left:11px;color:#17352b;font-size:23px;font-weight:750;letter-spacing:-1px">relay<span style="color:#176d51">.</span></td></tr></table></td></tr><tr><td style="padding:34px 36px 32px;background:#fff;border:1px solid #e3e9e3;border-radius:20px"><div style="color:#176d51;font-size:11px;font-weight:750;letter-spacing:1.5px;text-transform:uppercase">A message from Relay</div><h1 style="margin:10px 0 0;color:#17352b;font-size:28px;font-weight:700;letter-spacing:-.8px;line-height:1.25">Hello ${escapeHtml(shipment.recipient)}</h1><p style="margin:20px 0 0;color:#42564c;font-size:15px;line-height:1.75;overflow-wrap:anywhere">${safeMessage}</p><div style="margin-top:24px;padding-top:16px;border-top:1px solid #e7ece7;color:#718078;font-size:12px">Shipment ${escapeHtml(shipment.id)}</div>${linkBlock}</td></tr><tr><td align="center" style="padding:22px 12px 0;color:#7d8b83;font-size:12px;line-height:1.7"><div style="color:#42584e;font-weight:650">Across borders. Beyond expectations.</div><div style="padding-top:3px">Relay Shipping · Customer communication</div></td></tr></table></td></tr></table></body></html>`;
  const plainText = `RELAY ↗\nAcross borders. Beyond expectations.\n\nHello ${shipment.recipient},\n\n${message}${includeTrackingLink ? `\n\nTrack your shipment: ${trackingUrl}` : ""}\n\nShipment ${shipment.id}\nRelay Shipping`;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: [recipient], subject, text: plainText, html }),
  });
  if (!response.ok) {
    console.error("Resend customer email failed:", response.status);
    return { status: "failed", reason: "provider_rejected" };
  }
  return { status: "sent" };
}
