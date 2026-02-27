const express = require("express");
const path = require("path");
const nodemailer = require("nodemailer");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// ─── EMAIL CONFIGURATION ───────────────────────────────────────────────────
// Replace with your Gmail address and App Password
// To get Gmail App Password:
// 1. Go to Google Account → Security → 2-Step Verification (enable it)
// 2. Then go to Security → App Passwords → Select "Mail" → Generate
// 3. Paste the 16-character password below

const EMAIL_USER = "your_gmail@gmail.com";      // ← your Gmail
const EMAIL_PASS = "xxxx xxxx xxxx xxxx";        // ← your Gmail App Password

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS,
  },
});

// ─── SEND BOOKING CONFIRMATION EMAIL ──────────────────────────────────────
app.post("/send-confirmation", async (req, res) => {
  const { booking } = req.body;

  if (!booking || !booking.contactEmail) {
    return res.status(400).json({ success: false, message: "Missing booking data" });
  }

  const {
    ref, contactEmail, airline, code, from, to,
    depart, ret, type, duration, stops,
    dep, arr, pax, totalPaid, passengers
  } = booking;

  // Build passenger rows
  const paxRows = (passengers || []).map((p, i) => `
    <tr>
      <td style="padding:8px 12px;border-bottom:1px solid #f0ede5;">${i + 1}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #f0ede5;">${p.title} ${p.name}</td>
    </tr>`).join("");

  const emailHTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <style>
    body { margin:0; padding:0; background:#f5f3ee; font-family:'DM Sans',Arial,sans-serif; }
    .wrapper { max-width:600px; margin:0 auto; padding:30px 20px; }
    .card { background:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 4px 20px rgba(0,0,0,0.08); }
    .header { background:#0d1117; padding:32px 40px; text-align:center; }
    .header h1 { margin:0; color:#ffffff; font-size:24px; font-family:Georgia,serif; }
    .header h1 span { color:#e8c97a; }
    .body { padding:40px; }
    .success-badge { background:#ecfdf5; border:1px solid #a7f3d0; color:#059669; padding:10px 20px; border-radius:50px; display:inline-block; font-size:14px; font-weight:600; margin-bottom:24px; }
    h2 { font-family:Georgia,serif; font-size:22px; color:#0d1117; margin:0 0 6px; }
    .ref { font-family:monospace; font-size:16px; background:#faf8f3; padding:8px 16px; border-radius:8px; display:inline-block; letter-spacing:0.1em; font-weight:700; color:#0d1117; border:1px solid #e5e0d5; }
    .flight-box { background:#faf8f3; border:1px solid #e5e0d5; border-radius:12px; padding:24px; margin:24px 0; }
    .route { font-family:Georgia,serif; font-size:28px; font-weight:700; color:#0d1117; display:flex; align-items:center; gap:12px; }
    .arrow { color:#c9a84c; }
    .meta { color:#6b7280; font-size:13px; margin-top:8px; }
    .detail-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:16px; }
    .detail-item .label { font-size:11px; text-transform:uppercase; letter-spacing:0.06em; color:#9ca3af; }
    .detail-item .value { font-size:14px; font-weight:600; color:#0d1117; margin-top:2px; }
    table { width:100%; border-collapse:collapse; margin-top:16px; }
    th { background:#faf8f3; padding:8px 12px; text-align:left; font-size:12px; text-transform:uppercase; letter-spacing:0.05em; color:#6b7280; }
    .price-box { background:#0d1117; border-radius:12px; padding:24px; margin:24px 0; color:#fff; }
    .price-row { display:flex; justify-content:space-between; font-size:14px; margin-bottom:8px; color:rgba(255,255,255,0.7); }
    .price-total { display:flex; justify-content:space-between; font-size:18px; font-weight:700; color:#fff; border-top:1px solid rgba(255,255,255,0.15); padding-top:12px; margin-top:12px; }
    .price-total span:last-child { color:#e8c97a; }
    .footer { background:#faf8f3; padding:24px 40px; text-align:center; color:#9ca3af; font-size:12px; border-top:1px solid #e5e0d5; }
    .footer a { color:#c9a84c; }
  </style>
</head>
<body>
<div class="wrapper">
  <div class="card">
    <div class="header">
      <h1>Travel<span>Planner</span></h1>
      <p style="color:rgba(255,255,255,0.5);margin:6px 0 0;font-size:13px;">Your booking is confirmed ✓</p>
    </div>
    <div class="body">
      <div class="success-badge">✅ Booking Confirmed</div>
      <h2>Thank you for booking with us!</h2>
      <p style="color:#6b7280;margin:8px 0 16px;font-size:14px;">Your e-ticket reference number is:</p>
      <div class="ref">${ref}</div>

      <div class="flight-box">
        <div class="route">
          <span>${(from || "").split(" ")[0]}</span>
          <span class="arrow">→</span>
          <span>${(to || "").split(" ")[0]}</span>
        </div>
        <div class="meta">${type === "roundtrip" ? "Round Trip" : "One Way"} · ${airline} · ${code}</div>
        <div class="detail-grid">
          <div class="detail-item">
            <div class="label">Departure</div>
            <div class="value">${depart} at ${dep}</div>
          </div>
          <div class="detail-item">
            <div class="label">Arrival</div>
            <div class="value">${arr}</div>
          </div>
          <div class="detail-item">
            <div class="label">Duration</div>
            <div class="value">${duration}</div>
          </div>
          <div class="detail-item">
            <div class="label">Stops</div>
            <div class="value">${stops}</div>
          </div>
          ${ret ? `<div class="detail-item"><div class="label">Return Date</div><div class="value">${ret}</div></div>` : ""}
          <div class="detail-item">
            <div class="label">Passengers</div>
            <div class="value">${pax}</div>
          </div>
        </div>
      </div>

      <h3 style="font-family:Georgia,serif;font-size:16px;margin:24px 0 12px;">Passengers</h3>
      <table>
        <thead><tr><th>#</th><th>Name</th></tr></thead>
        <tbody>${paxRows || "<tr><td colspan='2' style='padding:8px 12px;color:#9ca3af;'>No passenger info</td></tr>"}</tbody>
      </table>

      <div class="price-box">
        <div class="price-row"><span>Base Fare</span><span>$${Math.round(totalPaid * 0.76).toLocaleString()}</span></div>
        <div class="price-row"><span>Taxes & Fees (8%)</span><span>$${Math.round(totalPaid * 0.061).toLocaleString()}</span></div>
        <div class="price-row"><span>GST (5%)</span><span>$${Math.round(totalPaid * 0.038).toLocaleString()}</span></div>
        <div class="price-row"><span>Convenience Fee</span><span>$199</span></div>
        <div class="price-total"><span>Total Paid</span><span>$${totalPaid?.toLocaleString()}</span></div>
      </div>

      <p style="font-size:13px;color:#6b7280;line-height:1.6;">
        Please arrive at the airport at least <strong>2 hours before</strong> your departure for domestic flights 
        and <strong>3 hours before</strong> for international flights. Carry a valid photo ID.
      </p>
    </div>
    <div class="footer">
      <p>© 2025 TravelPlanner · <a href="#">Support</a> · <a href="#">Manage Booking</a></p>
      <p style="margin-top:6px;">This is an automated confirmation email. Please do not reply.</p>
    </div>
  </div>
</div>
</body>
</html>`;

  try {
    await transporter.sendMail({
      from: `"TravelPlanner ✈️" <${EMAIL_USER}>`,
      to: contactEmail,
      subject: `✅ Booking Confirmed — ${ref} | ${from?.split(" ")[0]} → ${to?.split(" ")[0]}`,
      html: emailHTML,
    });

    console.log(`✅ Confirmation email sent to: ${contactEmail}`);
    res.json({ success: true, message: "Email sent successfully" });

  } catch (err) {
    console.error("❌ Email send failed:", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── START SERVER ──────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📧 Email sending: ${EMAIL_USER === "your_gmail@gmail.com" ? "⚠️  Not configured (update EMAIL_USER and EMAIL_PASS)" : "✅ Configured"}`);
});