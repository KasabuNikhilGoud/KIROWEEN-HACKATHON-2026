# Product: Recall OS

## What it is

A personal information retrieval system. Not a notes app, not a chatbot —
a system that understands information you have already received, saved,
discussed, or created across your digital life, and helps you find and
use it again later.

## The problem (validated by the founder's own usage)

People store important information in WhatsApp messages, links, PDFs,
images, voice notes, and AI chat histories. Months later they remember
*that* something was shared but cannot find *what* it was or *where* it
came from. Existing tools store data; they don't reliably recover context.

## Core capabilities (MVP)

1. **Capture inbox** — import WhatsApp chat exports (.txt), paste/save
   text, links, images, PDFs. Share-sheet / forward workflow is a later
   enhancement, not MVP.
2. **AI processing** — extract people, links, tasks/deadlines, ideas,
   decisions, documents. Auto-tag and summarize.
3. **Universal search** — keyword + semantic (pgvector) search across
   everything captured.
4. **Ask Recall** — natural-language Q&A grounded in original sources;
   every answer cites the original message/document, sender, and date.
5. **Source timeline** — every result returns original context, not just
   a summary.
6. **Action suggestions** — detect deadlines/tasks and suggest reminders;
   HUMAN APPROVES before anything is created. AI recommends, humans decide.

## Differentiation vs. existing products (Beamy, Nessie, Epicenter, Reseek)

- WhatsApp-export-first ingestion (not just manual save/forward)
- Grounded answers that always return original source + context
- Cross-source connection (WhatsApp + links + docs + AI chats in one index)
- Human-in-the-loop actions (no autonomous side effects)

## Hackathon framing

- Category: **Frankenstein** — stitches WhatsApp exports, semantic search,
  vision/OCR, LLM extraction, vector DB, and human approval into one product.
- Demo moment: import a real chat export → ask "what was the internship
  link sent last month?" → get the answer with original message context.
