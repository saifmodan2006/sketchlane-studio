---
name: ai-integration
description: Use when adding an AI feature to a product — chat, generation, search, classification, extraction, or automation — including prompts, data, cost, and safety.
---

# AI Integration

Add AI where it removes real work, not where it demos well. A feature that
saves a user ten minutes every day beats a chatbot nobody opens twice. Design
for the failure case first: the model will sometimes be wrong, slow, or
unavailable, and the product must still feel trustworthy.

## When to use this skill

- Adding chat, content generation, summarisation, or document extraction.
- Building semantic search or recommendations over a user's own data.
- Automating a repetitive business task with an agent or workflow.
- Reviewing an AI feature for cost, privacy, quality, or abuse risk.

## Workflow

1. **Name the job and the baseline.** What does the user do today, how long
   does it take, and what does "good" look like? If you cannot describe the
   non-AI baseline, you cannot tell whether the AI helps.
2. **Choose the smallest capability that fits.** Classification before
   generation, extraction before chat, a single call before an agent loop.
   Complexity multiplies cost, latency, and failure modes.
3. **Design the prompt like an interface.** State the role, the task, the
   input format, the output format, and the constraints. Ask for structured
   output (JSON with a schema) whenever code will consume the result, and
   validate it before use.
4. **Ground it in real data.** For questions about a user's documents,
   products, or records, retrieve the relevant material and answer from it
   (retrieval-augmented generation) instead of hoping the model remembers.
   Show sources where the user needs to verify.
5. **Keep a human in control.** Draft, suggest, and pre-fill — then let the
   person review before anything is sent, published, charged, or deleted.
   The more irreversible the action, the stronger the confirmation.
6. **Handle failure gracefully.** Timeouts, rate limits, malformed output,
   and empty results each need a designed response: retry with backoff,
   fall back to a simpler path, or explain plainly and offer the manual way.
7. **Protect data and keys.** API keys live on the server, never in client
   code. Send the model only the data the task needs, tell users what is
   sent where, and respect retention and training settings of your provider.
8. **Budget cost and latency.** Estimate tokens per request, cache repeated
   work, cap output length, stream long responses, and set per-user limits
   before a surprise bill or an abuser sets them for you.
9. **Evaluate with real examples.** Keep a small set of representative inputs
   with expected behaviour, run it on every prompt or model change, and read
   the failures yourself. Vibes are not an evaluation.
10. **Log, learn, iterate.** Record inputs, outputs, user corrections, and
    acceptance rates (with consent and care for privacy). Corrections are
    your best training signal for the next prompt revision.

## Checklist

- [ ] The job, baseline, and success measure are written down
- [ ] Smallest sufficient capability chosen; no agent loop by default
- [ ] Prompt specifies task, constraints, and a validated output format
- [ ] Answers about user data are grounded in retrieved sources
- [ ] Irreversible actions require explicit human confirmation
- [ ] Timeout, rate-limit, and malformed-output paths are designed
- [ ] Keys are server-side; only necessary data leaves the product
- [ ] Cost per request is estimated, capped, and monitored
- [ ] An evaluation set exists and runs on prompt/model changes
- [ ] Users can correct, reject, or bypass the AI result easily

## Quality bar

The feature should feel like a capable assistant, not a slot machine: fast
enough, right often enough, honest when unsure, and always easy to override.
If removing it would not make users complain, it was decoration.

## Common mistakes

- **Chatbot as the answer to everything.** A button that does the task beats
  a conversation about the task.
- **Unvalidated model output in production.** Parsing free text with hope
  breaks at 2 a.m. Use schemas and validate.
- **Sending everything to the model.** Whole databases in the prompt are
  slow, expensive, and a privacy incident waiting to happen.
- **No cost ceiling.** One enthusiastic user or one loop bug can spend a
  month's budget in an afternoon.
- **Trusting a demo.** Ten cherry-picked examples prove nothing. Evaluate on
  messy, real inputs, including the ones users will actually paste.
- **Hiding the AI.** Users deserve to know when content is generated and how
  to check it. Surprise is not a feature.
