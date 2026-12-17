# RAG pipeline

Use Node.js 24 and run `npm install`. Set `QDRANT_HOST`, `QDRANT_API_KEY`
and `GEMINI_API_KEY` in `.env`.

```sh
npm run index
node src/search.ts "Who co-founded Anthropic?"
```

Set the document paths in `src/loadDocument.ts`. Run `npm run index` again
after editing the documents.

Gemini's `gemini-embedding-001` embeds both document chunks and questions.
Qdrant stores 1536-dimensional vectors in the `rag_gemini` collection.
Gemini 3.5 Flash-Lite answers using the top five matches. If it returns HTTP
503 or 504 after a retry, the script tries Gemini 3.1 Flash-Lite with the same
passages. If both are busy, it shows the closest passage from Qdrant.
