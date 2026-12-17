import { QdrantClient } from "@qdrant/js-client-rest";
import { paths, loadDocument } from "./loadDocument.ts";
import { chunkDocument } from "./chunking.ts";
import { createEmbeddings } from "./embedding.ts";

async function indexDocuments() {
    const points = [];

    for (const path of paths) {
        const content = await loadDocument(path);
        const chunks = chunkDocument(content);
        if (chunks.length === 0) continue;

        const embeddings = await createEmbeddings(chunks, "RETRIEVAL_DOCUMENT");

        for (let i = 0; i < chunks.length; i++) {
            points.push({
                id: points.length,
                vector: embeddings[i],
                payload: { text: chunks[i], source: path },
            });
        }
    }

    if (points.length === 0) throw new Error("No text found");

    const client = new QdrantClient({
        url: process.env.QDRANT_HOST,
        apiKey: process.env.QDRANT_API_KEY,
    });

    const collection = await client.collectionExists("rag_gemini");
    if (!collection.exists) {
        await client.createCollection("rag_gemini", {
            vectors: { size: 1536, distance: "Cosine" },
        });
    }

    await client.upsert("rag_gemini", { points, wait: true });
    console.log("Indexed chunks:", points.length);

    // Remove leftover chunks if a document got shorter.
    const total = await client.count("rag_gemini", { exact: true });
    const oldIds = [];
    for (let id = points.length; id < total.count; id++) {
        oldIds.push(id);
    }

    if (oldIds.length > 0) {
        await client.delete("rag_gemini", { points: oldIds, wait: true });
    }
}

indexDocuments().catch((error) => {
    console.error("Indexing failed:", error.message);
    process.exitCode = 1;
});
