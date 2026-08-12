require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const contactRoute = require("./routes/contact");

const app = express();

/* ---------------- Security & parsing middleware ---------------- */
app.use(helmet());
app.use(express.json({ limit: "50kb" })); // small limit — this API only accepts form fields

/* ---------------- CORS ----------------
   Only allow requests from the domains listed in ALLOWED_ORIGINS (.env).
   In development this defaults to common local static-server ports. */
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      // allow non-browser tools (curl, server-to-server) with no origin header
      if (!origin) return callback(null, true);
      if (allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
  })
);

/* ---------------- Rate limiting ----------------
   Protects the contact endpoint (and email sending) from abuse. */
const contactLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MINUTES || 15) * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX || 5),
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, errors: ["Too many requests. Please try again later."] },
});

/* ---------------- Routes ---------------- */
app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "kabu-digitals-backend", time: new Date().toISOString() });
});

app.use("/api/contact", contactLimiter, contactRoute);

/* ---------------- 404 + error handling ---------------- */
app.use((req, res) => {
  res.status(404).json({ ok: false, errors: ["Not found."] });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({ ok: false, errors: ["Origin not allowed."] });
  }
  console.error(err);
  res.status(500).json({ ok: false, errors: ["Something went wrong."] });
});

/* ---------------- Start server ---------------- */
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`KABU DIGITALS backend running on port ${PORT}`);
});