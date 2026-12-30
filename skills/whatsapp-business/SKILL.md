---
name: whatsapp-business
description: Use when building or fixing a WhatsApp chatbot, ordering flow, or support inbox for a small business — opt-in, message templates, catalogues, payments, and handover to a human.
---

# WhatsApp Business

WhatsApp is where small businesses already take orders, so the bot must feel
like a fast, polite counter assistant — not a marketing blast. Every flow
either completes a task in under a minute or hands over cleanly to a person.

## When to use this skill

- A cafe, clinic, salon, or shop wants orders, bookings, or FAQs on WhatsApp.
- A client asks for bulk promotional messages or a "broadcast to everyone".
- Support replies are slow because one person answers the same 10 questions.
- An existing bot loops, spams, or traps customers with no human escape.

## Workflow

1. **Map the top 5 intents first.** Ask the owner for last week's chats and
   count them. If "price?", "timings?", and "book" are 80% of volume, build
   those three perfectly before touching anything else.
2. **Get opt-in before any proactive message.** Opt-in means the customer
   messaged first, ticked a box at checkout, or tapped a wa.me link. If you
   cannot point to that moment, do not send — bought lists get numbers banned.
3. **Respect the 24-hour window.** Inside 24 hours of the customer's last
   message you can reply freely. Outside it, only an approved template may
   open the conversation, so plan order updates as templates from day one.
4. **Write templates like receipts, not ads.** One purpose per template:
   "Order {{1}} confirmed, ready at {{2}}." If a template needs two offers
   and a discount to make sense, it will be rejected or reported as spam.
5. **Keep menus to 3 buttons or a 10-row list.** WhatsApp allows 3 reply
   buttons; use them for the top choices and put the rest in a list message.
   If a step needs typing a paragraph, redesign it as a tap.
6. **Confirm before charging or booking.** Echo the summary — item, quantity,
   total, time — and require an explicit "Confirm" tap. If the customer
   edits twice, offer a human instead of a third form.
7. **Hand over on clear triggers.** Two failed understanding attempts, the
   words "human", "call", or "complaint", any refund request, or 3 minutes
   stuck in one step: pause the bot, notify staff with the full transcript.
8. **Set honest response expectations.** If staff reply 9am–9pm, the bot says
   so at 11pm and offers booking for tomorrow. A fake "we'll reply shortly"
   at midnight destroys more trust than a closed sign.
9. **Cap proactive messages hard.** Maximum 2 marketing templates per customer
   per month, never before 9am or after 9pm local time, and stop forever on
   "STOP", "unsubscribe", or a block. Quality rating drops precede bans.
10. **Measure completion, not messages sent.** Track started vs finished
    orders, handover rate, and median first-response time weekly. If handover
    exceeds 30%, your menus are wrong — fix the flow, not the customer.

## Example ordering flow

```text
Customer: hi
Bot:      Welcome to Mina Coffee. [Order] [Menu & prices] [Talk to us]
Customer: taps Order -> list: Latte, Cold brew, Sandwich (max 10 rows)
Bot:      Cold brew x1 = 180. [Confirm] [Add item] [Cancel]
Customer: taps Confirm
Bot:      Order #42 confirmed, ready in 10 min. Reply HUMAN anytime.
Staff:    gets transcript + order in the shared inbox, bot stays silent
```

## Checklist

- [ ] Top 5 intents counted from real chats, not guessed by the owner
- [ ] Every proactive send traces to a recorded opt-in moment
- [ ] Templates approved, single-purpose, with variables tested
- [ ] No step requires typing more than a name, quantity, or address
- [ ] Order/booking summary echoed and explicitly confirmed before payment
- [ ] Handover triggers tested: "human", failure twice, refund, complaint
- [ ] Staff notified with transcript; bot stays silent after handover
- [ ] Business hours stated honestly outside staffed times
- [ ] Marketing capped at 2/month, 9am–9pm, instant STOP handling
- [ ] Weekly completion, handover, and response-time numbers reviewed

## Quality bar

A first-time customer finishes an order in under 60 seconds without typing a
sentence, and a frustrated customer reaches a human in one tap with staff
already seeing the whole conversation. If either path fails, the bot is not
ready, however clever its replies sound in a demo.

## Common mistakes

- **Blasting a bought or scraped list.** One spam-report spike can restrict
  or ban the business number permanently. There is no recovery script.
- **A bot with no exit.** Looping "I didn't understand" three times reads as
  contempt. Two failures, then a human — always.
- **Free-text forms in chat.** Asking for name, address, and date in one
  message guarantees malformed replies. One question per step, taps first.
- **Marketing disguised as a utility template.** "Your offer expires!"
  filed as order update gets templates paused and the account flagged.
- **Bot talking over staff.** If a human replies and the bot keeps sending
  menus, customers screenshot it. Handover must silence automation.
- **No fallback for media.** Customers send voice notes and photos of menus.
  Acknowledge them and route to staff instead of ignoring or erroring.
