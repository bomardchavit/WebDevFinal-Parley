import 'server-only';

export type CourtListenerResult = {
  caseName: string;
  absoluteUrl: string;
  court: string;
  dateFiled: string | null;
};

export type SearchOpinionsResult = {
  results: CourtListenerResult[];
};

type RawHit = {
  caseName?: string;
  case_name?: string;
  absolute_url?: string;
  court?: string;
  court_name?: string;
  dateFiled?: string;
  date_filed?: string;
};

const TOP_N = 5;

export async function searchOpinions(
  query: string,
  { timeoutMs = 5000 }: { timeoutMs?: number } = {},
): Promise<SearchOpinionsResult> {
  const url = `https://www.courtlistener.com/api/rest/v4/search/?q=${encodeURIComponent(
    query,
  )}&type=o`;

  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'User-Agent': 'parley-showcase/0.1',
  };
  const token = process.env.COURTLISTENER_TOKEN;
  if (token) headers.Authorization = `Token ${token}`;

  let res: Response;
  try {
    res = await fetch(url, { headers, signal: controller.signal });
  } finally {
    clearTimeout(t);
  }

  if (!res.ok) {
    throw new Error(`CourtListener HTTP ${res.status}`);
  }

  const body = (await res.json()) as { results?: RawHit[] };
  const raw = Array.isArray(body.results) ? body.results.slice(0, TOP_N) : [];

  const results: CourtListenerResult[] = raw.map((r) => ({
    caseName: r.caseName ?? r.case_name ?? 'Untitled',
    absoluteUrl: r.absolute_url ?? '',
    court: r.court_name ?? r.court ?? 'Unknown court',
    dateFiled: r.dateFiled ?? r.date_filed ?? null,
  }));

  return { results };
}
