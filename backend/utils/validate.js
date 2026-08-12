// Small dependency-free validator for the contact/project-request form.
// Keeps the backend lightweight — swap for a schema library (zod, joi)
// later if the form grows more fields.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ALLOWED_SERVICES = [
  "Graphic Design",
  "Website Development",
  "AI & Automation",
  "Digital Solution",
  "Other",
];

const ALLOWED_BUDGETS = [
  "Under KSh 5,000",
  "KSh 5,000–10,000",
  "KSh 10,000–25,000",
  "KSh 25,000+",
  "Not Sure",
];

function sanitize(str) {
  return String(str || "")
    .trim()
    .slice(0, 2000); // hard cap to stop abuse via giant payloads
}

function validateContactPayload(body) {
  const errors = [];

  const data = {
    name: sanitize(body.name),
    business: sanitize(body.business),
    email: sanitize(body.email),
    phone: sanitize(body.phone),
    service: sanitize(body.service),
    budget: sanitize(body.budget),
    details: sanitize(body.details),
    // honeypot field — real users never fill this in (hidden via CSS on the frontend)
    website: sanitize(body.website),
  };

  if (!data.name) errors.push("Name is required.");
  if (data.name.length > 120) errors.push("Name is too long.");

  if (!data.email) {
    errors.push("Email is required.");
  } else if (!EMAIL_RE.test(data.email)) {
    errors.push("Please provide a valid email address.");
  }

  if (!data.details) errors.push("Project details are required.");
  if (data.details.length > 2000) errors.push("Project details are too long.");

  if (data.service && !ALLOWED_SERVICES.includes(data.service)) {
    errors.push("Invalid service selected.");
  }

  if (data.budget && !ALLOWED_BUDGETS.includes(data.budget)) {
    errors.push("Invalid budget selected.");
  }

  return { data, errors };
}

module.exports = { validateContactPayload };