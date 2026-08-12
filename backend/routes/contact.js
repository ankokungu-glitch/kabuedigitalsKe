const express = require("express");
const { validateContactPayload } = require("../utils/validate");
const { sendProjectRequestEmail } = require("../utils/mailer");

const router = express.Router();

// POST /api/contact
router.post("/", async (req, res) => {
  const { data, errors } = validateContactPayload(req.body || {});

  // Honeypot: bots tend to fill every field, including hidden ones.
  // Pretend success so bots don't learn to avoid the field.
  if (data.website) {
    return res.status(200).json({ ok: true });
  }

  if (errors.length > 0) {
    return res.status(400).json({ ok: false, errors });
  }

  try {
    await sendProjectRequestEmail(data);
    return res.status(200).json({
      ok: true,
      message: "Your project request has been sent. We'll be in touch soon.",
    });
  } catch (err) {
    console.error("Failed to send project request email:", err.message);
    return res.status(502).json({
      ok: false,
      errors: [
        "We couldn't send your message right now. Please try again or contact us on WhatsApp.",
      ],
    });
  }
});

module.exports = router;