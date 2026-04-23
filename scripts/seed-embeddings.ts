import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { neon } from '@neondatabase/serverless';
import { GoogleGenAI } from '@google/genai';

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY is not set');

const sql = neon(process.env.DATABASE_URL);
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const EMBED_MODEL = 'gemini-embedding-001';
const EMBED_DIM = 768;

type Chunk = { documentName: string; pageRef: string; text: string };

const CASE_FILE_DIR = join(process.cwd(), 'data', 'case-file');

function chunkMarkdown(md: string): { documentName: string; sections: string[] } {
  const lines = md.split('\n');
  let documentName = 'Untitled';
  const sections: string[] = [];
  let current: string[] = [];

  for (const line of lines) {
    if (line.startsWith('# ') && documentName === 'Untitled') {
      documentName = line.slice(2).trim();
      continue;
    }
    if (line.startsWith('## ')) {
      if (current.length) sections.push(current.join('\n').trim());
      current = [line.slice(3).trim(), ''];
      continue;
    }
    current.push(line);
  }
  if (current.length) sections.push(current.join('\n').trim());

  return { documentName, sections: sections.filter((s) => s.length > 0) };
}

function toPgVector(v: number[]): string {
  return `[${v.join(',')}]`;
}

async function main() {
  const files = readdirSync(CASE_FILE_DIR).filter((f) => f.endsWith('.md'));
  console.log(`→ found ${files.length} markdown files in ${CASE_FILE_DIR}`);

  const chunks: Chunk[] = [];
  for (const file of files) {
    const raw = readFileSync(join(CASE_FILE_DIR, file), 'utf-8');
    const { documentName, sections } = chunkMarkdown(raw);
    sections.forEach((text, i) => {
      chunks.push({
        documentName,
        pageRef: `§${i + 1}, ¶1`,
        text,
      });
    });
    console.log(`  ${file} → ${sections.length} sections (doc: "${documentName}")`);
  }
  console.log(`→ ${chunks.length} chunks total`);

  console.log('→ TRUNCATE chunks');
  await sql`TRUNCATE chunks`;

  console.log(`→ embedding ${chunks.length} chunks with ${EMBED_MODEL} (dim ${EMBED_DIM})`);
  const resp = await ai.models.embedContent({
    model: EMBED_MODEL,
    contents: chunks.map((c) => c.text),
    config: {
      outputDimensionality: EMBED_DIM,
      taskType: 'RETRIEVAL_DOCUMENT',
    },
  });

  const embeddings = resp.embeddings;
  if (!embeddings || embeddings.length !== chunks.length) {
    throw new Error(
      `expected ${chunks.length} embeddings, got ${embeddings?.length ?? 0}`,
    );
  }

  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i];
    const values = embeddings[i].values;
    if (!values || values.length !== EMBED_DIM) {
      throw new Error(`embedding ${i}: expected ${EMBED_DIM} dims, got ${values?.length ?? 0}`);
    }
    const vec = toPgVector(values);
    await sql`
      INSERT INTO chunks (document_name, page_ref, text, embedding)
      VALUES (${c.documentName}, ${c.pageRef}, ${c.text}, ${vec}::vector)
    `;
    console.log(`  + ${c.documentName} / ${c.pageRef}`);
  }

  const countRows = await sql`SELECT COUNT(*)::int AS n FROM chunks`;
  console.log(`✓ seed complete — chunks table now has ${countRows[0].n} rows`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
