# Parley

A real-time AI co-counsel for live legal negotiations. Scripted cold-open demo, three live API-backed sandboxes, and a fully-specified product concept.

**Live site:** _https://parley-showcase.vercel.app_ (placeholder — URL set when M1 is deployed)

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS v3
- Framer Motion (springs)
- Fraunces / Inter / JetBrains Mono via `next/font`
- Google Gemini via `@google/genai` — `gemini-2.5-flash` for reasoning (claim extraction, citation verdict, retrieval rerank) and `gemini-embedding-001` (768-d) for embeddings
- CourtListener REST API for case-law search (free, no key required)
- Neon Postgres + pgvector
- Hosted on Vercel

## APIs

- **Gemini 2.5 Flash** powers all structured-output tasks via JSON-schema response mode (`responseMimeType: "application/json"` + `responseSchema`). Single model, one `GEMINI_API_KEY`.
- **CourtListener** provides the live opinion search behind the citation-checker sandbox; anonymous access is sufficient for basic search, with a 5-second server-side timeout and a cached Brown v. Board fallback if the upstream is down.

## Status: M1 complete

Scaffold, design tokens, fonts, and placeholder landing page in place. Timeline engine (M2) and live API sandboxes (M3) are next.

## Credits

- Opposing counsel portrait generated with Google Gemini using the prompt in `/public/avatars/opposing-counsel.prompt.txt`. The depicted person is fictional.
