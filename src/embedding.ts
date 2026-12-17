import OpenAI from "openai";
import dotenv from "dotenv";
dotenv.config();

export const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export async function createEmbeddings(chunks: string[]) {
    const embedding = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: chunks,
        encoding_format: "float",
        dimensions: 1536,
    });

    return embedding.data.map((item) => item.embedding);
}
