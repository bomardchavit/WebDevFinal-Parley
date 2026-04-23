import { neon } from '@neondatabase/serverless';

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
const sql = neon(process.env.DATABASE_URL);

async function main() {
  console.log('→ CREATE EXTENSION IF NOT EXISTS vector');
  await sql`CREATE EXTENSION IF NOT EXISTS vector`;

  console.log('→ DROP TABLE IF EXISTS chunks');
  await sql`DROP TABLE IF EXISTS chunks`;

  console.log('→ CREATE TABLE chunks (vector(768))');
  await sql`
    CREATE TABLE chunks (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      document_name TEXT NOT NULL,
      page_ref TEXT NOT NULL,
      text TEXT NOT NULL,
      embedding vector(768) NOT NULL,
      tsv tsvector GENERATED ALWAYS AS (to_tsvector('english', text)) STORED
    )
  `;

  console.log('→ CREATE INDEX chunks_embedding_idx (hnsw, vector_cosine_ops)');
  await sql`
    CREATE INDEX chunks_embedding_idx
      ON chunks USING hnsw (embedding vector_cosine_ops)
  `;

  console.log('→ CREATE INDEX chunks_tsv_idx (gin)');
  await sql`CREATE INDEX chunks_tsv_idx ON chunks USING gin (tsv)`;

  console.log('✓ migration complete');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
