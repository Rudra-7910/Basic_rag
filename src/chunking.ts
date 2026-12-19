export const chunkSize = 120;

export function chunkDocument(text: string, size = chunkSize, overlap = 20) {
    if (!Number.isInteger(size) || size < 1) {
        throw new Error("Chunk size must be a positive integer.");
    }
    if (!Number.isInteger(overlap) || overlap < 0 || overlap >= size) {
        throw new Error("Overlap must be between 0 and size - 1.");
    }

    const words = text.trim().split(/\s+/);
    if (!words[0]) return [];

    const chunks = [];
    for (let start = 0; start < words.length; start += size - overlap) {
        const end = start + size;
        chunks.push(words.slice(start, end).join(" "));
        if (end >= words.length) break;
    }
    return chunks;
}
