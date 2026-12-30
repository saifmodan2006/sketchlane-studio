---
name: api-integration
description: Use when connecting a client app to a third-party API — CRMs, WhatsApp, shipping, maps, AI providers — or debugging why an integration broke.
---

# API Integration

Integrations fail at 2 a.m. in ways the docs never mention: a token expired,
a rate limit halved, a field quietly renamed. Build for the failure, and
the happy path takes care of itself.

## When to use this skill

- Wiring a client's app to a CRM, payment, messaging, or AI provider.
- A sync that "mostly works" but drops or duplicates records.
- Choosing between polling, webhooks, and a queue for external data.
- Handing an integration to a client who must maintain it without you.

## Workflow

1. **Read the rate limits before writing code.** Note requests/minute,
   daily caps, and burst rules. If the client needs 5,000 calls/day and
   the free tier allows 1,000, that is a pricing conversation now, not a
   production incident later.
2. **Probe with real calls in a sandbox first.** Create, read, update, and
   deliberately break one request. Save the actual responses — docs lie,
   payloads don't. Check: are IDs strings or numbers? Timestamps UTC?
   Does an empty list return `[]`, `null`, or a 404?
3. **Wrap the provider behind your own interface.** `send_whatsapp(to, body)`
   in your code, provider details inside one file. When the client switches
   from Twilio to Meta's API, you rewrite one file, not forty call sites.
4. **Set timeouts on every call.** 5–10 seconds to connect, 30 seconds
   total, unless the endpoint is known-slow. No timeout means one hung
   provider request can pin your worker until the whole queue stalls.
5. **Retry only what is safe to retry.** GETs and idempotent writes: retry
   429/5xx with backoff (1s, 2s, 4s, plus jitter, max 3–4 tries), honouring
   `Retry-After`. Never blind-retry a "create order" POST — check first
   whether the first attempt actually landed.
6. **Prefer webhooks over polling; verify them.** Polling every minute
   burns quota and still lags. For webhooks: verify the signature, respond
   200 within 5 seconds, process async, and dedupe on the provider's event
   ID — providers redeliver, and "payment succeeded" twice must not ship twice.
7. **Store the raw payload.** Save the full webhook/response JSON with a
   timestamp before mapping it. When the client says "the address was
   wrong", you can prove what the provider actually sent.
8. **Handle token expiry as a normal event.** OAuth access tokens die in
   1 hour; refresh tokens get revoked when passwords change. On a 401,
   refresh once and retry; on refresh failure, alert a human and pause the
   sync instead of hammering the API with a dead token.
9. **Map fields defensively.** Providers return `null`, missing keys, and
   numbers-as-strings. Validate at your boundary, default explicitly, and
   log — don't crash — on an unexpected shape. One weird record must not
   kill a 10,000-record sync; skip it, record it, continue.
10. **Make syncs resumable and observable.** Checkpoint progress (last
    synced ID/timestamp), log counts (fetched/created/updated/skipped/
    failed), and expose a "last successful sync" time the client can see.

## Retry decision table

```text
429 rate limited     → wait Retry-After, retry, slow your overall rate
500/502/503          → backoff retry, max 4, then queue for later
401 token expired    → refresh once, retry once, else alert + pause
400 validation       → do NOT retry; log payload, fix mapping
Timeout on POST      → query provider for the record before re-sending
```

## Checklist

- [ ] Rate limits and pricing tier checked against real expected volume
- [ ] Sandbox probed; real request/response payloads saved as fixtures
- [ ] Provider wrapped behind one internal interface file
- [ ] Every HTTP call has connect + total timeouts
- [ ] Retries use backoff + jitter and only for safe operations
- [ ] Webhooks signature-verified, deduped by event ID, processed async
- [ ] Raw payloads stored before mapping, with timestamps
- [ ] Token refresh handled; dead refresh token alerts a human
- [ ] Bad records are skipped and logged, never crash the whole sync
- [ ] Sync progress checkpointed; last-success time visible to the client

## Quality bar

Kill the provider connection mid-sync, revoke the token, and replay a
webhook twice. The system should pause cleanly, alert someone, create zero
duplicates, and resume where it stopped — not corrupt the client's data.

## Common mistakes

- **Polling every 30 seconds "to be real-time".** You will hit the rate
  limit by lunch. Webhooks, or poll at the interval the data changes.
- **Trusting the docs' example payload.** Field names in production differ.
  Code against captured real responses.
- **Retrying everything.** A retried non-idempotent POST creates duplicate
  orders, charges, and messages — the classic integration bug.
- **No dedupe on webhooks.** Providers guarantee at-least-once delivery.
  Without event-ID dedupe, every redelivery is a duplicate side effect.
- **Keys in frontend code.** Anything in the browser bundle is public.
  Provider calls with secret keys belong on your server.
- **Silent failure.** A sync that died three weeks ago, noticed by the
  client. Alert on failure; show last-success prominently.
