---
name: backend-api
description: Use when designing, building, or reviewing an HTTP API — endpoints, data model, authentication, errors, and operational safety.
---

# Backend API

An API is a promise other people's code depends on. Design it so a stranger
can predict it: consistent names, honest errors, and no surprises hiding in
the happy path.

## When to use this skill

- Designing endpoints for a new product, app, or integration.
- Adding authentication, pagination, or file handling to an existing API.
- Reviewing an API before launch or before a client builds against it.
- Debugging why an integration fails in production but worked locally.

## Workflow

1. **Start from the client's jobs.** List what callers must accomplish, then
   design the smallest set of endpoints that does those jobs well. Resources
   first, actions only where a resource model truly does not fit.
2. **Model the data before the routes.** Define each resource's fields,
   types, required versus optional, and relationships. Most API pain is a
   data-model problem wearing a routing costume.
3. **Use boring, predictable conventions.** Plural nouns for collections,
   standard HTTP methods and status codes, ISO 8601 timestamps in UTC, and
   one casing style everywhere. Cleverness here costs every consumer time.
4. **Design errors as carefully as success.** Every error returns a stable
   machine-readable code, a human-readable message, and the field at fault
   where relevant. Never leak stack traces, SQL, or internal paths.
5. **Validate at the boundary.** Check types, ranges, lengths, and formats on
   every input, server-side, regardless of what the client promises. Reject
   unknown fields or ignore them deliberately — decide, then document it.
6. **Authenticate and authorise separately.** Authentication answers "who are
   you"; authorisation answers "may you do this to this resource". Check
   ownership on every request that touches someone else's data.
7. **Paginate every list.** Cursor-based pagination for large or changing
   collections, a sane default page size, and a maximum the client cannot
   exceed. An unbounded list endpoint is a future outage.
8. **Make writes safe to retry.** Support idempotency keys for payments,
   orders, and other create operations where a network retry must not create
   a duplicate. Document which endpoints are idempotent.
9. **Version deliberately.** Additive changes (new optional fields) are safe.
   Renames, removals, and meaning changes need a new version and a migration
   note. Never silently change what a field means.
10. **Observe and document.** Log requests with a correlation id, monitor
    error rates and latency, and publish examples for every endpoint —
    request, success response, and at least one error.

## Endpoint sketch

```text
GET    /v1/designs            List designs (paginated)
POST   /v1/designs            Create a design
GET    /v1/designs/{id}       Read one design
PATCH  /v1/designs/{id}       Update fields
DELETE /v1/designs/{id}       Delete a design
```

```json
{
  "error": {
    "code": "validation_failed",
    "message": "Name is required.",
    "field": "name"
  }
}
```

## Checklist

- [ ] Endpoints map to real client jobs; resource names are consistent
- [ ] Data model, required fields, and types are written down
- [ ] Errors have stable codes, clear messages, and no internal details
- [ ] All input is validated server-side; ownership is checked per request
- [ ] Secrets and tokens never appear in URLs, logs, or error messages
- [ ] Lists are paginated with a capped page size
- [ ] Retry-sensitive writes support idempotency
- [ ] Rate limits protect expensive and authentication endpoints
- [ ] Versioning and deprecation policy is documented
- [ ] Every endpoint has a tested example, including an error case

## Quality bar

A competent developer with only your documentation should integrate without
asking you a question, and a malicious caller with only your documentation
should still fail to read, modify, or exhaust anything that is not theirs.

## Common mistakes

- **Trusting the client.** Hidden fields and disabled buttons are not
  security. Validate and authorise on the server, every time.
- **200 OK with an error inside.** Status codes exist so clients and
  monitoring can react. Use them honestly.
- **Leaking internals.** Database errors, file paths, and user existence
  hints ("email not found" versus "wrong password") all help attackers.
- **No pagination until it hurts.** Adding it later breaks existing clients;
  design it in from the first list endpoint.
- **Breaking changes without a version.** Renaming a field in production is
  an outage for every consumer you forgot about.
- **Documentation written from memory.** Generate or test examples against
  the real API, or they will drift within a release.
