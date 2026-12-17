import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config({ quiet: true });

export const gemini = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

export async function createEmbeddings(chunks: string[], taskType: string) {
    const response = await gemini.models.embedContent({
        model: "gemini-embedding-001",
        contents: chunks,
        config: {
            taskType: taskType,
            outputDimensionality: 1536,
        },
    });

    if (response.embeddings?.length !== chunks.length) {
        throw new Error("Gemini did not return an embedding for every chunk.");
    }

    return response.embeddings.map((item) => {
        if (!item.values) throw new Error("Missing embedding");
        return item.values;
    });
}
