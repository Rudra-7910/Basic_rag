import { QdrantClient } from "@qdrant/js-client-rest";
import { createEmbeddings, openai } from "./embedding.ts";

const client = new QdrantClient({
    url: process.env.QDRANT_HOST,
    apiKey: process.env.QDRANT_API_KEY,
});

const queryText = process.argv.slice(2).join(" ") || "Who is Sam Altman?";
const embeddings = await createEmbeddings([queryText]);

const results = await client.query("rag_openai", {
    query: embeddings[0],
    with_payload: true,
    limit: 5,
});

let context = "";
for (const result of results.points) {
    console.log(`Source: ${result.payload?.source}`);
    console.log(`Score: ${result.score}`);
    console.log("---");
    context += result.payload?.text + "\n\n";
}

const answer = await openai.responses.create({
    model: "gpt-4.1-mini",
    instructions: "Answer only from the context. If the answer is missing, say you don't know.",
    input: `Context: ${context}\nQuestion: ${queryText}`,
    store: false,
});

console.log(answer.output_text);
