---
name: authentication-security
description: Use when adding login, sessions, roles, password reset, OTP, or OAuth to a client app — or reviewing one before it handles real users.
---

# Authentication & Security

Most small-app breaches are boring: a session that never expires, a reset
link that works twice, an admin route protected only by a hidden button.
Fix those first; exotic attacks are rarely your problem at 500 users.

## When to use this skill

- A client asks for login, signup, "forgot password", or Google sign-in.
- Adding roles (admin, staff, customer) or multi-tenant access.
- A review before launch, handover, or connecting payments.
- Users report being logged out randomly, or never logged out at all.

## Workflow

1. **Pick the session model by app shape.** Server-rendered web app: opaque
   session cookie, stored server-side, revocable. Mobile/SPA calling your
   own API: short-lived access token (15 minutes) plus rotating refresh
   token (7–30 days). If you cannot revoke it, do not issue it for 30 days.
2. **Hash passwords with a slow KDF, never SHA-256 alone.** Argon2id or
   bcrypt (cost 12) via your framework's built-in. If you are writing your
   own hashing code, stop — that is the bug.
3. **Set cookie flags deliberately.** `HttpOnly; Secure; SameSite=Lax` for
   session cookies; `SameSite=Strict` for admin panels. A token readable by
   JavaScript in `localStorage` is one XSS bug away from account takeover.
4. **Make reset and OTP flows single-use and short-lived.** Reset link:
   30–60 minutes, invalidated after use and after a password change. OTP:
   6 digits, 5–10 minute expiry, max 5 attempts, then lock that code and
   require a new one. Log every reset request with IP and timestamp.
5. **Rate-limit the auth surface, not just the API.** Login: 5 failures per
   account per 15 minutes, then exponential delay. Signup and OTP-send:
   3 per hour per email/phone and 10 per hour per IP. Return the same
   message for "no such user" and "wrong password".
6. **Authorise on the server, per resource.** Check ownership on every
   read/write: `WHERE id = ? AND owner_id = current_user`. Test it by
   changing the ID in the URL while logged in as a second user — if you
   see their invoice, you have an IDOR, the #1 small-app leak.
7. **Treat roles as data, not code branches scattered everywhere.** One
   `require_role('admin')` guard on the route group beats 40 inline `if`
   checks, one of which you will forget. Default new users to least access.
8. **Plan account recovery before launch.** Decide: email-only, or phone
   too? What if the sole admin loses access? Document a break-glass path
   (e.g. a one-time CLI command that promotes a user) and test it once.
9. **Audit the secrets.** No keys in git history, frontend bundles, or
   screenshots in the client WhatsApp group. Rotate anything ever shared
   in chat. `.env` in `.gitignore` on day one, not after the first push.

## Failure cases to test

```text
- Reset link clicked twice            → second click: "link expired"
- OTP entered 6 times wrong           → code locked, must request new
- GET /invoices/1042 as another user  → 404 (not 403; don't confirm it exists)
- Session cookie after password change → all other sessions invalidated
- Login 10x with wrong password       → throttled, correct password still
                                        works after the delay window
```

## Checklist

- [ ] Sessions/tokens expire and can be revoked server-side
- [ ] Passwords hashed with Argon2id/bcrypt; no plaintext anywhere
- [ ] Cookies are HttpOnly, Secure, SameSite set on purpose
- [ ] Reset links and OTPs are single-use, short-lived, attempt-capped
- [ ] Login, signup, and OTP endpoints are rate-limited per account and IP
- [ ] Ownership checked server-side on every resource access (IDOR test done)
- [ ] Role guard applied at route-group level; default role is least access
- [ ] Error messages don't reveal whether an account exists
- [ ] Break-glass admin recovery documented and tested once
- [ ] No secrets in repo, bundle, logs, or chat history

## Quality bar

Hand a tester two accounts and your route list. If they can read, edit, or
guess their way into the other account's data, or reuse any emailed link,
the auth is not done — regardless of how good the login page looks.

## Common mistakes

- **JWTs that live for a year.** A stolen token becomes a permanent key.
  Short access tokens plus rotation, or server-side sessions.
- **"Admin" checked only in the UI.** Hiding the button stops nobody who
  can read your API calls in devtools.
- **OTP with no attempt limit.** 6 digits is 1,000,000 guesses; unthrottled,
  a script finishes that overnight.
- **Reset links that never expire.** They sit in inboxes forever, forwarded
  and searched. 60 minutes, single use.
- **Rolling your own crypto or session store.** Use the framework's auth;
  spend your hours on the client's actual product.
- **Logging passwords or tokens "for debugging".** Logs get shared,
  backed up, and screenshotted. Redact auth headers by default.
