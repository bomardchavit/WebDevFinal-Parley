# Parley PRD v2.1 — Stack Addendum (supersedes v2.0 §4 and §7)

**Date:** 2026-04-23
**Status:** Approved for build. Supersedes the LLM/embeddings rows of PRD v2.0 and SPEC (1).md §2 where they conflict.

## Change summary

The three API-backed sandboxes and the retrieval-embeddings pipeline all move from **Anthropic + OpenAI** to a single **Google Gemini** stack. CourtListener remains unchanged.

| Concern | v2.0 (Anthropic + OpenAI) | v2.1 (Google) |
|---|---|---|
| Claim extraction (`/api/claims`) | `claude-opus-4-7` + tool-use | `gemini-2.5-flash` + JSON-schema response mode |
| Citation verdict (`/api/citation`) | `claude-haiku-4-5-20251001` | `gemini-2.5-flash` + JSON-schema response mode |
| Retrieval rerank (`/api/retrieve`) | `claude-haiku-4-5-20251001` | `gemini-2.5-flash` + JSON-schema response mode |
| Embeddings (seed + query) | OpenAI `text-embedding-3-small` (768-d) | Google `gemini-embedding-001` with `outputDimensionality: 768` |
| SDK | `@anthropic-ai/sdk`, `openai` | `@google/genai` |
| Server secret(s) | `ANTHROPIC_API_KEY`, `OPENAI_API_KEY` | `GEMINI_API_KEY` |

DB schema (`vector(768)`) is unchanged because `gemini-embedding-001` supports output dimensionality of 768.

## Why

- **One provider, one key.** Simpler local setup, fewer ways to break in prod.
- **Cost floor.** Flash is cheap enough that the three sandboxes comfortably fit in the <$10/mo non-functional target even under demo traffic.
- **Structured output parity.** Gemini's `responseMimeType: "application/json"` + `responseSchema` gives the same forced-JSON guarantee the Anthropic tool-use path was chosen for, without the overhead of declaring function tools.

## Rubric implications ("API Usage" pillar)

The rubric rewards APIs used in service of real site behavior, not logo count. v2.1 still exercises:

1. **Gemini generation** — three distinct structured-output prompts across three sandboxes, each with its own function schema.
2. **Gemini embeddings** — retrieval pipeline over pre-embedded Hawthorne v. Meridian documents.
3. **CourtListener REST** — live opinion search with server-side timeout and cached fallback.

The footer/architecture copy must credit Google Gemini (generation + embeddings) and CourtListener; prior references to Anthropic and OpenAI are to be removed.

## Security rules (unchanged, restated)

- `GEMINI_API_KEY` is server-only. **Never** prefix with `NEXT_PUBLIC_`.
- Zero browser → Google API direct calls. All generation and embedding requests originate in Node.js serverless routes.
- Inputs are not logged. Rate-limit storage records IP + endpoint + timestamp only.

## Out of scope (unchanged from PRD v2.0 §3.2)

Stack change does not re-open any item in v2.0's out-of-scope list. In particular: no model fine-tuning, no self-hosting, no desktop build, no auth/accounts.

## Files touched by this addendum

- `CLAUDE.md` — Stack, API Usage pillar, Hard rules
- `SPEC (1).md` — §2 Stack, §3 repo layout, §4 env vars, §8.2/8.3/8.4 LLM references, §9 DB comment, §11 tests, §14 getting started
- `parley-showcase/.env.local(.example)` — `GEMINI_API_KEY` replaces `ANTHROPIC_API_KEY` and `OPENAI_API_KEY`
- `parley-showcase/lib/gemini.ts` — replaces `lib/anthropic.ts` + `lib/openai.ts`
- `parley-showcase/app/api/claims/route.ts`, `app/api/citation/route.ts` — rewritten against `@google/genai`
- `parley-showcase/package.json` — removed `@anthropic-ai/sdk` and `openai`, added `@google/genai`

The original `Parley_PRD_v2.docx` is retained for historical reference; this markdown addendum is the current source of truth where they conflict.
