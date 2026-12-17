import { QdrantClient } from "@qdrant/js-client-rest";
import { readdir } from "fs/promises";
import { loadDocument } from "./loadDocument.ts";
import { chunkDocument } from "./chunking.ts";
import { createEmbeddings } from "./embedding.ts";

const client = new QdrantClient({
    url: process.env.QDRANT_HOST,
    apiKey: process.env.QDRANT_API_KEY,
});

const files = await readdir("./src/docs");
const documents = [];

for (const file of files) {
    if (!file.endsWith(".txt")) continue;

    const content = await loadDocument(`./src/docs/${file}`);
    const chunks = chunkDocument(content);

    for (const chunk of chunks) {
        documents.push({ text: chunk, source: file });
    }
}

if (documents.length === 0) throw new Error("No documents found");

const embeddings = await createEmbeddings(documents.map((doc) => doc.text));

const collection = await client.collectionExists("rag_openai");
if (!collection.exists) {
    await client.createCollection("rag_openai", {
        vectors: { size: 1536, distance: "Cosine" },
    });
}

const points = documents.map((doc, idx) => ({
    id: idx,
    vector: embeddings[idx],
    payload: doc,
}));

await client.upsert("rag_openai", { points, wait: true });

// Remove old chunks if the files got shorter.
if (collection.exists) {
    const total = await client.count("rag_openai", { exact: true });
    const oldIds = [];
    for (let id = points.length; id < total.count; id++) {
        oldIds.push(id);
    }
    if (oldIds.length > 0) {
        await client.delete("rag_openai", { points: oldIds, wait: true });
    }
}

console.log("Indexed chunks:", points.length);
