# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A Cloudflare Worker serving [R2-Explorer](https://r2explorer.com) — a Google Drive-like UI for `catch-eos-bucket` — secured via Cloudflare Access (team: `distwer`). It receives inbound email (Cloudflare Email Routing on `eos-lab.org`, `mail.eos-lab.org`, `ruby.eos-lab.org`), stores it as parsed JSON in R2, and exposes compose/reply via Cloudflare Email Sending (`boxmail` binding).

Live at `box.eos-lab.org`. `workers.dev` is **disabled** (`"workers_dev": false`).

## Commands

```bash
npm install          # install dependencies
npm run dev          # local dev via wrangler dev
npm run deploy       # deploy to Cloudflare
npm run cf-typegen   # regenerate worker-configuration.d.ts — run after wrangler.json binding changes
npx wrangler tail    # stream live worker logs
```

## Architecture

### Worker (`src/index.ts`)

Wraps `R2Explorer` for the file/email browser and inbound email storage, and adds two custom endpoints before delegating to the explorer:

| Route | Purpose |
|---|---|
| `GET /api/email-meta?key=…` | Reads a stored email JSON from R2 and returns fields for reply pre-population |
| `POST /api/send` | Sends an email via the `boxmail` Send Email binding |

Both endpoints are covered by Cloudflare Access (same as the rest of the Worker).

### Bindings (`wrangler.json`)

| Binding | Type | Target |
|---|---|---|
| `bucket` | R2 | `catch-eos-bucket` |
| `ASSETS` | Static assets | `./dashboard/` |
| `boxmail` | Send Email | Cloudflare Email Sending beta |

### Dashboard (`dashboard/`)

Pre-compiled Vue/Quasar SPA from `r2-explorer` npm package — do not edit compiled assets. Updates come via `npm update r2-explorer`.

**Custom overlay**: `dashboard/mail-ui.js` is injected via `<script src="/mail-ui.js" defer>` in `dashboard/index.html`. It adds:
- A floating **COMPOSE** button (bottom-right, always visible)
- A floating **REPLY** button (appears only on `/:bucket/email/:folder/:file` routes)
- A Gmail-style compose panel (bottom-right slide-up, minimisable, Ctrl/Cmd+Enter to send)

The panel fetches `/api/email-meta` when on an email view to pre-populate reply fields. Route changes are tracked by intercepting Vue Router's `history.pushState`/`replaceState`.

### Email storage format

R2 Explorer stores inbound emails parsed by `postal-mime` as JSON at:
```
.r2-explorer/emails/{folder}/{filename}.json
```
Top-level fields include: `from.address`, `from.name`, `to[].address`, `subject`, `date`, `messageId`, `text`, `html`, `attachments`.

## Key Configuration Points

| What | Where |
|---|---|
| Read-only toggle | `readonly` in `src/index.ts` |
| Cloudflare Access team | `cfAccessTeamName` in `src/index.ts` |
| Email target bucket | `emailRouting.targetBucket` in `src/index.ts` |
| From address suggestions | `<datalist id="mail-from-suggestions">` in `dashboard/mail-ui.js` |

## `/api/send` Payload

```json
{
  "from": "box@eos-lab.org",
  "to": "recipient@example.com",
  "cc": "optional@example.com",
  "subject": "Subject line",
  "text": "Body text",
  "inReplyTo": "<message-id-of-original>",
  "references": "<message-id-of-original>"
}
```

`from` must be on a domain with Cloudflare Email Sending configured (`eos-lab.org`, `mail.eos-lab.org`, `ruby.eos-lab.org`). `cc`, `inReplyTo`, `references` are optional.

TypeScript strict mode is **off** (`"strict": false` in `tsconfig.json`).
