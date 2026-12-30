---
name: rag-chatbot
description: Use when building a chatbot that answers from a client's documents, website, or help centre — chunking, retrieval, grounding, and evaluation.
---

# RAG Chatbot

A RAG chatbot is only as good as its retrieval. When it hallucinates, the
cause is usually boring: bad chunks, stale documents, or no instruction to
say "I don't know". Fix the pipeline before swapping models.

## When to use this skill

- A client wants a bot answering from their PDFs, site, or support docs.
- The bot gives confident wrong answers, or cites pages that don't exist.
- Deciding chunk size, embedding model, or vector store for a small corpus.
- Adding a WhatsApp/website chat widget backed by company knowledge.

## Workflow

1. **Inventory the source material first.** Count documents, pages, and
   update frequency. 40 clean help articles is a weekend project; 3,000
   scanned PDFs with tables is a data-cleaning project wearing a chatbot
   costume. Price accordingly.
2. **Clean before you chunk.** Strip navigation, footers, cookie banners,
   and repeated boilerplate from scraped pages. Extract text from PDFs and
   eyeball 5 random pages — if tables come out as word salad, fix
   extraction now, because embeddings of garbage retrieve garbage.
3. **Chunk by meaning, ~300–600 tokens, with overlap.** Split on headings
   and paragraphs first; use 10–15% overlap so answers spanning a boundary
   survive. Keep the document title and heading inside each chunk's text —
   "Refund policy > Damaged items" retrieves far better than naked prose.
4. **Store metadata with every chunk.** Source URL/file, title, section,
   last-updated date. You need it for citations, for deleting a document's
   chunks when it changes, and for answering "where did it learn that?"
5. **Retrieve more, then rerank or trim.** Fetch top 10–20 chunks, keep
   the best 3–5 above a similarity threshold. If nothing clears the
   threshold, the correct answer is "I don't have that information" plus
   a human handoff — not the model's best guess.
6. **Ground the prompt hard.** "Answer only from the context below. If the
   context doesn't contain the answer, say so. Cite the source for each
   claim." Then test with questions the docs cannot answer; a bot that
   invents a returns address will invent a price next.
7. **Handle updates as a pipeline, not a re-upload.** When a document
   changes: delete its old chunks, re-chunk, re-embed. Nightly or on-change
   sync for websites. A bot quoting last year's pricing is worse than no bot.
8. **Build a 30-question test set before launch.** Real questions from the
   client's inbox/WhatsApp, with expected answers and sources. Score every
   prompt/model/chunk change against it. "Feels better" is not a metric;
   27/30 grounded-correct is.
9. **Log every conversation with its retrieved chunks.** When the client
   reports a wrong answer, you can see whether retrieval missed, the doc
   was wrong, or the model ignored context — three different fixes.
10. **Watch cost per conversation.** Embeddings are cheap; long contexts
    are not. Cap context tokens, cache embeddings, and if volume grows,
    route simple FAQs to a smaller model. Quote the client a per-1,000-
    chats estimate before launch, not after the first bill.

## Example chunk with metadata

```json
{
  "text": "Refund policy > Damaged items: Report damage within 7 days...",
  "source": "https://example.com/refunds",
  "title": "Refund policy",
  "section": "Damaged items",
  "updated_at": "2026-11-02"
}
```

## Checklist

- [ ] Source inventory done: count, quality, update frequency known
- [ ] Boilerplate stripped; extracted text spot-checked on random pages
- [ ] Chunks 300–600 tokens, heading-aware, 10–15% overlap
- [ ] Every chunk carries source, title, section, updated date
- [ ] Similarity threshold set; below it, bot declines and offers handoff
- [ ] Prompt forbids answering outside context; citations required
- [ ] Document updates delete and replace old chunks automatically
- [ ] 30-question test set scored before launch and after each change
- [ ] Conversations logged with retrieved chunks for debugging
- [ ] Cost per 1,000 chats estimated and shared with the client

## Quality bar

Ask 10 questions the documents answer, 5 they don't, and 5 with traps
(old price, similar product names). Passing means grounded answers with
citations, honest "I don't know" on the rest, and zero invented facts.

## Common mistakes

- **Chunking by fixed character count mid-sentence.** Answers get sliced
  in half and retrieval returns fragments. Split on structure first.
- **No similarity threshold.** Top-5 chunks always return *something*;
  without a cutoff, irrelevant context invites confident nonsense.
- **Indexing once and forgetting.** Prices and policies change; a stale
  index makes the bot confidently outdated. Automate re-sync.
- **Testing only with questions you wrote from the docs.** Use real
  customer phrasing — typos, Hinglish, half-sentences — or launch day
  becomes your test set.
- **Blaming the model for retrieval misses.** Check the logged chunks
  first; most "hallucinations" are missing or wrong context.
- **No human handoff.** A bot that can't escalate turns one unanswered
  question into a lost customer. Always offer a person or a callback.
