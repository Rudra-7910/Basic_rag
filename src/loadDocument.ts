/// <reference types="node" />
import {readFile} from "fs/promises";
export async function loadDocument(path: string): Promise<string> {
    const data = await readFile(path, { encoding: "utf-8" });
    console.log(data);
    return data;
}