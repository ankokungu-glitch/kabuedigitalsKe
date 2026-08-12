# KABU DIGITALS — Backend

A small Node.js + Express API with one job: receive the website's contact /
project-request form, validate it, and email it to your inbox (with an
auto-confirmation to the visitor). Built to be cheap to run and easy to
deploy — no database required.

## Stack

- **Express** — HTTP server & routing
- **Nodemailer** — sends email via any SMTP provider
- **helmet** — sensible security headers
- **express-rate-limit** — throttles submissions per IP
- **cors** — restricts which frontend domains can call the API
- Hidden honeypot field support — silently drops bot submissions

## Project structure

```
server.js           App entry point: middleware, CORS, rate limiting, routes
routes/contact.js   POST /api/contact — validates input, sends email
utils/validate.js   Dependency-free input validation + sanitization
utils/mailer.js     Nodemailer transport + email templates
.env.example         Copy to .env and fill in real values
package.json
```

## 1. Install

Requires Node.js 18+.

```bash
cd kabu-digitals-backend
npm install
```

## 2. Configure environment variables

```bash
cp .env.example .env
```

Then edit `.env`:

| Variable | Description |
|---|---|
| `PORT` | Port to listen on (hosting platforms usually set this for you) |
| `ALLOWED_ORIGINS` | Comma-separated list of frontend URLs allowed to call this API |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` | Your email provider's SMTP settings |
| `SMTP_USER` / `SMTP_PASS` | SMTP login credentials (for Gmail, use an [App Password](https://myaccount.google.com/apppasswords), not your normal password) |
| `MAIL_FROM` | The "from" address on outgoing emails |
| `MAIL_TO` | Your business inbox — where project requests land |
| `RATE_LIMIT_MAX` / `RATE_LIMIT_WINDOW_MINUTES` | Spam/abuse protection on the contact endpoint |

Any SMTP provider works. Gmail is fine for low volume. For a business
sending real client emails, a transactional provider is more reliable at
scale and easier to set up than Gmail: **Resend**, **Brevo (Sendinblue)**,
**Mailgun**, or **SendGrid** all offer free tiers with SMTP credentials you
can drop straight into `.env`.

## 3. Run locally

```bash
npm run dev     # auto-restarts on file changes (nodemon)
# or
npm start       # plain node
```

Server starts on `http://localhost:4000` (or your `PORT`). Check it's alive:

```bash
curl http://localhost:4000/api/health
```

## API

### `GET /api/health`
Returns `{ ok: true }` — useful for uptime checks and confirming the
deployment is live.

### `POST /api/contact`
Body (JSON):
```json
{
  "name": "Jane Doe",
  "business": "Jane's Bakery",
  "email": "jane@example.com",
  "phone": "0712345678",
  "service": "Website Development",
  "budget": "KSh 5,000–10,000",
  "details": "I need a website for my bakery..."
}
```
Responses:
- `200 { ok: true, message: "..." }` — email sent
- `400 { ok: false, errors: [...] }` — validation failed
- `429` — rate limit hit
- `502 { ok: false, errors: [...] }` — email provider failed to send

## Connecting the frontend

In the frontend's `script.js`, set:
```js
var API_BASE_URL = "https://your-backend-url.onrender.com";
```
And make sure that same frontend URL is listed in the backend's
`ALLOWED_ORIGINS` environment variable.

---

## Deploying the backend — recommended: Render

**Render** is the best fit here: free tier available, deploys straight from
a GitHub repo, zero server management, environment variables managed in a
dashboard, and automatic HTTPS. Good for a small business API like this one.

### Steps

1. Push the `kabu-digitals-backend` folder to a GitHub repository (make sure
   `.env` is **not** committed — `.gitignore` already excludes it).
2. Go to [render.com](https://render.com) → **New → Web Service** → connect
   your GitHub repo.
3. Configure:
   - **Root Directory:** `kabu-digitals-backend` (if it's part of a larger repo)
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance type:** Free (fine for a contact form; upgrade later if traffic grows)
4. Under **Environment**, add every variable from `.env.example` with your
   real values (SMTP credentials, `MAIL_TO`, `ALLOWED_ORIGINS` set to your
   live frontend URL, etc).
5. Deploy. Render gives you a URL like `https://kabu-digitals-backend.onrender.com`.
6. Test it: `curl https://kabu-digitals-backend.onrender.com/api/health`
7. Put that URL into the frontend's `API_BASE_URL` and redeploy the frontend.

**Note on the free tier:** Render's free web services spin down after
inactivity and take a few seconds to wake on the next request — fine for a
low-traffic contact form, but if that cold-start delay matters to you,
upgrade to a paid instance (a few dollars/month) for an always-on server.

### Alternatives

- **Railway** ([railway.app](https://railway.app)) — same workflow as
  Render (GitHub → deploy), usage-based free credit rather than a sleeping
  free tier, so no cold starts. Good second choice.
- **Fly.io** — more control over regions/scaling, slightly more setup
  (a `fly.toml` + CLI deploy). Worth it only if you outgrow Render/Railway.
- **A VPS (DigitalOcean, Linode, Hetzner)** — full control, but you manage
  the OS, process manager (e.g. `pm2`), reverse proxy (nginx), and TLS
  certificates yourself. Only worth it if you're already comfortable with
  server administration or plan to host more than just this API.

For a single-form business site, **Render** (or Railway if you want to
avoid cold starts) is the right amount of infrastructure — no servers to
patch, HTTPS included, and a redeploy is just a git push.