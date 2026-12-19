import { QdrantClient } from "@qdrant/js-client-rest";
import { paths, loadDocument } from "./loadDocument.ts";
import { chunkDocument, chunkSize } from "./chunking.ts";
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
                vector: {
                    dense: embeddings[i],
                    sparse: {
                        text: chunks[i],
                        model: "qdrant/bm25",
                        options: { avg_len: chunkSize },
                    },
                },
                payload: { text: chunks[i], source: path, chunk: i + 1 },
            });
        }
    }
    if (points.length === 0) throw new Error("No text found");

    const client = new QdrantClient({
        url: process.env.QDRANT_HOST,
        apiKey: process.env.QDRANT_API_KEY,
    });

    const collection = await client.collectionExists("rag_hybrid");
    if (!collection.exists) {
        await client.createCollection("rag_hybrid", {
            vectors: { dense: { size: 1536, distance: "Cosine" } },
            sparse_vectors: { sparse: { modifier: "idf" } },
            hnsw_config: { m: 16, ef_construct: 100, full_scan_threshold: 10 },
            optimizers_config: { indexing_threshold: 10 },
        });
    }
    await client.upsert("rag_hybrid", { points, wait: true });
    console.log("Indexed chunks:", points.length);
    const total = await client.count("rag_hybrid", { exact: true });
    const oldIds = [];
    for (let id = points.length; id < total.count; id++) {
        oldIds.push(id);
    }

    if (oldIds.length > 0) {
        await client.delete("rag_hybrid", { points: oldIds, wait: true });
    }
}
indexDocuments().catch((error) => {
    console.error("Indexing failed:", error.message);
    process.exitCode = 1;
});
