# r2exp-catch-eos

An [R2 Explorer](https://r2explorer.com) deployment that adds **email compose, reply, and send** on top of the standard inbound email viewer, using Cloudflare Email Routing (receive) and Cloudflare Email Sending beta (send).

Secured with Cloudflare Access. Deployed as a single Cloudflare Worker at a custom domain.

---

## What this adds over vanilla R2 Explorer

| Feature | How |
|---|---|
| **Compose** new emails from any domain address | Floating COMPOSE button → Gmail-style slide-up panel |
| **Reply** to received emails | REPLY button appears when viewing an email; pre-populates To/Subject/quoted body |
| **Sent folder** | Each sent email is stored to R2 so it surfaces in R2 Explorer's email section |
| **INBOX / SENT nav buttons** | FAB buttons for quick navigation between email sections |
| **Navigation bug fix** | Patches R2 Explorer's compiled-code bug where email→file transitions produce `hostname + undefined` and crash the page |

The UI is injected as `dashboard/mail-ui.js` — a single vanilla-JS file appended to the compiled R2 Explorer SPA via a `<script>` tag in `index.html`. No build step needed.

---

## Architecture

```
Cloudflare Worker (src/index.ts)
├── GET  /api/email-meta?key=…   → reads stored email JSON from R2, returns reply fields
├── POST /api/send               → sends via Email Sending binding; stores copy to R2 /sent
└── *                            → delegated to R2Explorer()

dashboard/
├── index.html      → compiled R2 Explorer SPA + <script src="/mail-ui.js" defer>
├── mail-ui.js      → compose/reply panel overlay (vanilla JS, no framework)
└── assets/         → compiled Vue/Quasar SPA from r2-explorer npm package
```

### Bindings needed

| Binding | Type | Purpose |
|---|---|---|
| `bucket` | R2 | stores emails + files |
| `ASSETS` | Static assets | serves `./dashboard/` |
| `boxmail` | Send Email | Cloudflare Email Sending beta |

---

## Setup

### 1. Prerequisites

- Cloudflare account with R2 enabled
- **Email Routing** configured on your zone (for receiving)
- **Email Sending** (beta) enabled — request access at [developers.cloudflare.com/email-routing/email-workers/send-email-workers](https://developers.cloudflare.com/email-routing/email-workers/send-email-workers/)
- Cloudflare Access application protecting the Worker's custom domain

### 2. Clone and install

```bash
git clone https://github.com/thuruht/r2exp-catch-eos
cd r2exp-catch-eos
npm install
```

### 3. Configure `wrangler.json`

```json
{
  "name": "your-worker-name",
  "main": "src/index.ts",
  "compatibility_date": "2025-10-08",
  "workers_dev": false,
  "assets": {
    "directory": "./dashboard",
    "binding": "ASSETS",
    "html_handling": "auto-trailing-slash",
    "not_found_handling": "single-page-application"
  },
  "r2_buckets": [
    { "binding": "bucket", "bucket_name": "your-r2-bucket" }
  ],
  "send_email": [
    { "name": "boxmail" }
  ]
}
```

### 4. Configure `src/index.ts`

```typescript
const explorer = R2Explorer({
  readonly: false,
  cfAccessTeamName: "your-access-team-name",  // or remove if not using CF Access
  emailRouting: { targetBucket: "bucket" },
});
```

### 5. Update the From address suggestions

In `dashboard/mail-ui.js`, find the `<datalist id="mail-from-list">` block and replace the options with addresses on your domain:

```html
<datalist id="mail-from-list">
  <option value="you@yourdomain.com">
  <option value="hello@yourdomain.com">
</datalist>
```

The `from` address must be on a domain with Cloudflare Email Sending configured.

### 6. Deploy

```bash
npm run deploy
```

---

## Email storage format

Received emails are stored by R2 Explorer at:
```
.r2-explorer/emails/inbox/{timestamp}-{uuid}.json
```

Sent emails are stored by this Worker at:
```
.r2-explorer/emails/sent/{timestamp}-{uuid}.json
```

Both use the same postal-mime JSON structure so R2 Explorer renders them identically.

---

## `/api/send` payload

```json
{
  "from": "you@yourdomain.com",
  "to": "recipient@example.com",
  "cc": "optional@example.com",
  "subject": "Subject line",
  "text": "Body text",
  "inReplyTo": "<message-id-of-original>",
  "references": "<message-id-of-original>"
}
```

`cc`, `inReplyTo`, and `references` are optional.

---

## Development

```bash
npm run dev        # local dev via wrangler dev
npm run deploy     # deploy to Cloudflare
npm run cf-typegen # regenerate worker-configuration.d.ts after binding changes
npx wrangler tail  # stream live logs
```
