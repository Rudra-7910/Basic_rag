export function chunkDocument(text: string): string[] {
    return text.replaceAll("\r\n", "\n").split("\n\n").map((chunk) => chunk.trim()).filter((chunk) => chunk.length > 0);
}
