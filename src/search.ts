import { ApiError } from "@google/genai";
import { QdrantClient } from "@qdrant/js-client-rest";
import { createEmbeddings, gemini } from "./embedding.ts";

async function search(question: string) {
    const embeddings = await createEmbeddings([question], "RETRIEVAL_QUERY");

    const client = new QdrantClient({
        url: process.env.QDRANT_HOST,
        apiKey: process.env.QDRANT_API_KEY,
    });

    const results = await client.query("rag_gemini", {
        query: embeddings[0],
        with_payload: true,
        limit: 5,
    });

    let context = "";
    for (const result of results.points) {
        const document = result.payload;
        if (!document) continue;

        console.log("Source:", document.source);
        console.log("Score:", result.score);
        context += document.text + "\n\n";
    }

    if (!context) {
        console.log("No matching passages found.");
        return;
    }

    const models = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];

    for (const model of models) {
        try {
            const answer = await gemini.models.generateContent({
                model: model,
                contents: `Context: ${context}\nQuestion: ${question}`,
                config: {
                    systemInstruction: "Answer only from the context. If the answer is missing, say you don't know.",
                    httpOptions: { retryOptions: { attempts: 2 }, timeout: 30000 },
                },
            });

            console.log("Model:", model);
            console.log(answer.text);
            return;
        } catch (error) {
            if (!(error instanceof ApiError)) throw error;
            if (error.status !== 503 && error.status !== 504) throw error;
            console.log(model, "is temporarily unavailable.");
        }
    }

    console.log("Both models are busy. Closest document passage:");
    console.log(results.points[0].payload?.text);
}

const question = process.argv.slice(2).join(" ") || "Who is Sam Altman?";
search(question).catch((error) => {
    console.error("Search failed:", error.message);
    process.exitCode = 1;
});
