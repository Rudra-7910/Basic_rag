# RAG pipeline

Use Node.js 24 and run `npm install`. Set `QDRANT_HOST`, `QDRANT_API_KEY`
and `GEMINI_API_KEY` in `.env`.

```sh
npm run index
npm run search -- "Who co-founded Anthropic?"
```

Set the text file paths in `src/loadDocument.ts`. Run `npm run index` again
after changing the documents or chunk settings. The indexer writes to
`rag_hybrid` and leaves the old `rag_gemini` collection untouched.

## How search works

1. `src/chunking.ts` splits each file into chunks of up to 120 words with
   20 words of overlap. The first two chunks cover words 1–120 and 101–220.
   Set `overlap` to 0 to try independent chunks.
2. `src/indexing.ts` stores two vectors per chunk in Qdrant. Gemini's
   `gemini-embedding-001` produces a 1536-dimensional dense vector. Qdrant's
   `qdrant/bm25` produces a sparse vector for the inverted index. We use
   the chunk size as an estimate of average passage length for BM25.
3. `src/search.ts` asks Qdrant for up to 10 matches by meaning (cosine
   similarity with HNSW) and 10 by keyword (BM25). The low HNSW thresholds
   in `src/indexing.ts` are for this small example.
4. Reciprocal Rank Fusion (RRF) combines the two rankings. The terminal
   shows each of the top five passages' file, chunk number and RRF score.
   This score reflects rank across the two lists, not a confidence percentage.

Gemini 3.5 Flash-Lite answers using the top five matches. If it returns HTTP
503 or 504 after a retry, the script tries Gemini 3.1 Flash-Lite with the same
passages. If both are busy, it shows the closest passage from Qdrant.
