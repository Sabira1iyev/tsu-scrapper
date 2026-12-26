import { readFile, writeFile } from "node:fs/promises";
import { PDFParse } from "pdf-parse";

const links = JSON.parse(await readFile("pdf-links.json", "utf-8"));
const first = links[0];



const res = await fetch(first.url);
console.log(res.status);

const buffer = Buffer.from(await res.arrayBuffer());
const parser = new PDFParse({ data: buffer });
const { text } = await parser.getText();
await parser.destroy();

await writeFile("sample.txt", text, "utf-8");
console.log(text.slice(0, 1500));
