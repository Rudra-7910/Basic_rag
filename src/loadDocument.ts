import { readFile } from "fs/promises";

export const paths = [
    "./src/docs/claude.txt",
    "./src/docs/sam_haltman.txt",
];

export async function loadDocument(path: string) {
    const data = await readFile(path, "utf-8");
    return data;
}
