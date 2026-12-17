import { loadDocument } from "./loadDocument.ts";

const content= await loadDocument("./src/docs/sam_haltman.txt");
export function chunkDocument(text: string): string[] {
    return text.split("\n\n").map((chunk) => chunk.trim()).filter((chunk) => chunk.length > 0);
}


console.log(chunkDocument(content))