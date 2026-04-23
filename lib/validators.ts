import { z } from 'zod';

export const ClaimsRequest = z.object({
  segment: z.string().trim().min(1).max(500),
});
export type ClaimsRequest = z.infer<typeof ClaimsRequest>;

export const ClaimSchema = z.object({
  text: z.string().min(1),
  type: z.enum(['numerical', 'citation', 'event', 'assertion']),
  entities: z.array(z.string()),
  priority: z.union([z.literal(1), z.literal(2), z.literal(3)]),
});
export type Claim = z.infer<typeof ClaimSchema>;

export const ClaimsResponse = z.object({
  claims: z.array(ClaimSchema),
});

export const CitationRequest = z.object({
  citation: z.string().trim().min(1).max(200),
  claimAbout: z.string().trim().max(500).optional(),
});
export type CitationRequest = z.infer<typeof CitationRequest>;

export const CitationStatus = z.enum([
  'VERIFIED',
  'DISPUTED',
  'UNVERIFIABLE',
  'NEEDS_CONTEXT',
]);

export const CitationSource = z.object({
  title: z.string(),
  url: z.string(),
  court: z.string(),
  year: z.number().int().nullable(),
});

export const CitationVerdict = z.object({
  status: CitationStatus,
  rationale: z.string().min(1),
});

export const RetrieveRequest = z.object({
  claim: z.string().trim().min(1).max(300),
});
export type RetrieveRequest = z.infer<typeof RetrieveRequest>;

export const RetrieveCard = z.object({
  documentName: z.string(),
  pageRef: z.string(),
  snippet: z.string(),
  score: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  reason: z.string(),
});
export type RetrieveCard = z.infer<typeof RetrieveCard>;
