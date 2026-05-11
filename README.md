# mcp.twilio

MCP server for [Twilio](https://twilio.com) — SMS, WhatsApp, voice calls, and OTP verification. Exposes eight tools over HTTP, deployable via Docker and GitHub Actions.

---

## Tech stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 20 (ESM) |
| Language | TypeScript 5 — strict, NodeNext module resolution |
| MCP protocol | `@modelcontextprotocol/sdk` — Streamable HTTP transport (stateless) |
| Validation | Zod |
| Package manager | pnpm |
| Containerization | Docker — multi-stage build, non-root user, read-only FS |
| Reverse proxy | Nginx — TLS termination, rate limiting (30 req/min per IP) |
| CI/CD | GitHub Actions — deploy on version tag push (`v*`) |

---

## Architecture

```
src/
  index.ts              — entry point: wires transport, MCP server, HTTP server
  config.ts             — Zod env validation + base URLs
  twilio/
    client.ts           — twilioGet / twilioPost (Basic Auth + form-encoded)
    types.ts            — TypeScript interfaces for Twilio API responses
  tools/
    types.ts            — ToolDefinition interface
    index.ts            — tool registry
    send-sms.ts
    send-whatsapp.ts
    get-message.ts
    list-messages.ts
    make-call.ts
    send-otp.ts
    verify-otp.ts
    get-balance.ts
  server/
    mcp.ts              — MCP server: tool list + dispatch
    http.ts             — HTTP server: /health + /mcp routing
```

### Authentication

Twilio uses **HTTP Basic Auth**: `Account SID` as username, `Auth Token` as password. No token refresh needed — credentials are static.

POST bodies are `application/x-www-form-urlencoded` (Twilio's REST convention), not JSON.

Two base URLs are used:
- `https://api.twilio.com/2010-04-01/Accounts/{SID}` — SMS, WhatsApp, calls, balance
- `https://verify.twilio.com/v2` — OTP (Verify service)

---

## Available tools

| Tool | Description |
|---|---|
| `send_sms` | Send an SMS to any phone number |
| `send_whatsapp` | Send a WhatsApp message |
| `get_message` | Fetch message status by SID |
| `list_messages` | List recent messages with filters |
| `make_call` | Initiate a voice call with TwiML or text-to-speech |
| `send_otp` | Send a one-time password via SMS, WhatsApp, or call |
| `verify_otp` | Validate an OTP code entered by a user |
| `get_balance` | Check current account balance |

### OTP flow

```
1. send_otp(to: "+573001234567", channel: "whatsapp")
   → Twilio sends a 6-digit code to the user

2. verify_otp(to: "+573001234567", code: "123456")
   → { valid: true, status: "approved" }
```

Requires `TWILIO_VERIFY_SERVICE_SID`. Create a Verify service at [console.twilio.com/verify](https://console.twilio.com/verify).

---

## Getting your Twilio credentials

1. Sign up at [twilio.com](https://twilio.com).
2. Your **Account SID** and **Auth Token** are on the Console dashboard.
3. Buy a phone number for SMS/voice at **Phone Numbers > Manage > Buy a number**.
4. For WhatsApp sandbox: go to **Messaging > Try it out > Send a WhatsApp message**.
5. For production WhatsApp: apply for a WhatsApp Business sender.

---

## Local development

```bash
cp .env.example .env
# fill in your credentials

pnpm install
pnpm dev
```

Server starts on `http://localhost:7780`.

---

## Connecting to Claude Code

```json
{
  "mcpServers": {
    "twilio": {
      "type": "http",
      "url": "http://localhost:7780/mcp"
    }
  }
}
```

Or once deployed:

```json
{
  "mcpServers": {
    "twilio": {
      "type": "http",
      "url": "https://twilio-mcp.danigomez.dev/mcp"
    }
  }
}
```

---

## Docker

```bash
cp .env.example .env.local
docker compose up --build -d
```

---

## Production deployment (GitHub Actions)

Triggers on `git tag v* && git push --tags`.

### Required GitHub secrets

| Secret | Description |
|---|---|
| `SERVER_KEY_SSH` | Base64-encoded SSH private key |
| `SERVER_HOST` | Server IP or hostname |
| `SERVER_USER` | SSH username |
| `GIT_TOKEN` | GitHub PAT with repo read access |
| `GIT_USER` | GitHub username |
| `GIT_REPO` | Repository name |
| `TWILIO_ACCOUNT_SID` | Account SID (starts with AC) |
| `TWILIO_AUTH_TOKEN` | Auth Token |
| `TWILIO_FROM_NUMBER` | Default SMS/call sender (E.164) |
| `TWILIO_WHATSAPP_FROM` | Default WhatsApp sender (whatsapp:+number) |
| `TWILIO_VERIFY_SERVICE_SID` | Verify Service SID (optional, starts with VA) |
| `CLOUDFLARE_ORIGIN_CERT` | Cloudflare origin certificate (PEM) |
| `CLOUDFLARE_ORIGIN_KEY` | Cloudflare origin private key |

### Deploying to a different domain

In `.github/workflows/nginx.yml`:
1. Replace `twilio-mcp.danigomez.dev` with your domain.
2. Rename cert file references (`danigomez.dev.pem` / `danigomez.dev.key`).

### Release

```bash
git tag v1.0.0
git push origin v1.0.0
```

---

## Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Run with tsx watch |
| `pnpm build` | Compile TypeScript to `dist/` |
| `pnpm start` | Run compiled output |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Type check without emitting |
