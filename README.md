# RAG pipeline

Use Node.js 24 and run `npm install`. Set `OPENAI_API_KEY`, `QDRANT_HOST` and
`QDRANT_API_KEY` in `.env`.

```sh
npm run index
npm run search -- "Who co-founded Anthropic?"
```

Indexing reads the text files in `src/docs` and saves OpenAI's 1536-dimensional
`text-embedding-3-small` vectors in Qdrant's `rag_openai` collection.
Search embeds your question with the same model and sends the top five matches
to `gpt-4.1-mini` for an answer. Both commands require OpenAI API credits.
