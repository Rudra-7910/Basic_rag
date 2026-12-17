export function chunkDocument(text: string) {
    const content = text.replaceAll("\r\n", "\n");
    const chunks = content.split("\n\n");

    return chunks.map((chunk) => chunk.trim()).filter((chunk) => chunk.length > 0);
}
