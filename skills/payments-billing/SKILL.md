---
name: payments-billing
description: Use when adding checkout, subscriptions, invoices, refunds, or webhooks from a payment provider to a client product.
---

# Payments & Billing

Payment code is where small bugs become real money: double charges, orders
marked paid that never were, refunds nobody can trace. Slow down here even
when the client wants it "by Friday".

## When to use this skill

- Adding one-time checkout or subscriptions to a store, SaaS, or booking app.
- Handling refunds, failed renewals, invoices, or GST/tax on receipts.
- Debugging "customer paid but order shows unpaid" (or the reverse).
- Choosing a provider for a client in a specific country/currency.

## Workflow

1. **Confirm the money facts first.** Country of the business, currencies,
   who holds the merchant account (the client, never you), payout schedule,
   and fees. If the client cannot receive payouts in their country, the
   provider choice is wrong no matter how good its API is.
2. **Never touch card numbers.** Use the provider's hosted checkout or
   embedded elements. If card data touches your server, you inherit PCI
   obligations a small team cannot carry. No exceptions for "just testing".
3. **Create the order before the payment.** Save your order row as
   `pending` with amount, currency, and items, then create the provider
   session referencing your order ID. If the browser dies mid-checkout,
   you still know what was being bought.
4. **Trust webhooks, not the redirect.** The success page proves nothing —
   users close tabs, and attackers fake return URLs. Mark paid only on a
   signature-verified webhook (`payment.succeeded`, `checkout.completed`),
   deduped by event ID so a redelivery can't fulfil twice.
5. **Verify amount and currency server-side.** Compare the webhook amount
   against your stored order total. A mismatch (tampered price, stale cart)
   means hold fulfilment and flag it — never ship on "close enough".
6. **Use integer minor units everywhere.** Store paise/cents as integers
   (₹499.00 = `49900`). Floats turn 0.1 + 0.2 into a reconciliation
   argument. Format for display only at the edge.
7. **Make every money action idempotent.** Idempotency key on charge/
   refund creation, unique constraint on provider payment ID. A double-
   clicked Pay button or retried request must produce one charge.
8. **Design the unhappy paths explicitly.** Failed renewal: retry schedule
   (e.g. day 1, 3, 5), grace period before downgrading, dunning email.
   Refund: full/partial rules, who can issue, restock or not. Chargeback:
   who gets alerted, what evidence to submit, by when.
9. **Reconcile weekly, automatically.** A job comparing provider payouts/
   charges against your orders, flagging orphans both ways: paid-but-no-
   order and order-marked-paid-but-no-charge. Ten lines of SQL beats a
   month-end surprise.
10. **Test the matrix in sandbox before go-live.** Success, decline,
    insufficient funds, 3-D Secure challenge, webhook delayed 10 minutes,
    webhook never arriving (then reconcile via provider API lookup),
    refund of a partially fulfilled order.

## Order state flow

```text
pending ──webhook: paid──▶ paid ──▶ fulfilled
   │                          │
   ├──webhook: failed──▶ failed └──refund──▶ refunded (full/partial)
   └──no webhook 24h──▶ expired (check provider before cancelling)
```

## Checklist

- [ ] Merchant account is the client's; payout country/currency confirmed
- [ ] Hosted checkout/elements used; no card data on your server
- [ ] Order row created as pending before the payment session
- [ ] Paid status set only by signature-verified, deduped webhooks
- [ ] Webhook amount/currency checked against stored order total
- [ ] Amounts stored as integer minor units; no floats for money
- [ ] Idempotency keys on charges and refunds; unique provider IDs
- [ ] Failed-renewal retries, grace period, and dunning emails defined
- [ ] Refund and chargeback process documented with an owner
- [ ] Weekly reconciliation job flags mismatches both directions

## Quality bar

Replay the same webhook three times, kill the browser mid-checkout, and
tamper with the price in the request. Exactly one charge, one fulfilment,
and a flagged mismatch — anything else means the billing is not ready.

## Common mistakes

- **Marking paid on the success redirect.** The return URL is user-
  controlled. Webhooks (verified) or a server-side provider lookup only.
- **Floats for money.** `19.99 * 100 = 1998.9999` becomes a real ₹1-short
  bug at scale. Integers in minor units, always.
- **No idempotency on the Pay button.** Double-click, double charge,
  angry customer, chargeback. Disable the button *and* use keys.
- **Ignoring failed renewals.** Silent churn: card expires, access
  continues or cuts off abruptly. Dunning plus grace period fixes both.
- **Refunding from the dashboard with no record.** Your DB still says
  paid; support and accounting diverge. Refund through your system, or
  sync dashboard refunds via webhook.
- **Testing only the success card.** Declines, 3DS, and delayed webhooks
  are where production breaks. Test them before the client does.
