const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
      char
    ],
  );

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
      // Fall back to the request origin when the optional URL is malformed.
    }
  }
  const trackingUrl = `${baseUrl}/track?ref=${encodeURIComponent(shipment.tracking_token)}`;
  const status = String(event.status || "Shipment update").replaceAll("_", " ");
  const eventDate = new Date(event.created_at);
  const eventTime = Number.isNaN(eventDate.getTime())
    ? String(event.created_at || "")
    : eventDate.toLocaleString("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";
  const details = [event.location, event.public_note].filter(Boolean);
  const htmlDetails = details.map((value) => `<p>${escapeHtml(value)}</p>`).join("");
  const textDetails = details.join("\n\n");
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
      text: `Hello ${shipment.recipient},\n\nYour shipment ${shipment.id} has a tracking update: ${status}.\n${eventTime}\n\n${textDetails ? `${textDetails}\n\n` : ""}Track your shipment: ${trackingUrl}`,
      html: `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#17231d"><h2>Shipment update</h2><p>Hello ${escapeHtml(shipment.recipient)},</p><p>Your shipment <strong>${escapeHtml(shipment.id)}</strong> has a new tracking update.</p><p><strong>${escapeHtml(status)}</strong><br>${escapeHtml(eventTime)}</p>${htmlDetails}<p><a href="${escapeHtml(trackingUrl)}">Track your shipment</a></p></div>`,
    }),
  });
  if (!response.ok) {
    console.error("Resend shipment notification failed:", response.status);
    return { status: "failed", reason: "provider_rejected" };
  }
  return { status: "sent" };
}
