import {readFile, writeFile} from "node:fs/promises";
import { PDFParse } from "pdf-parse";

const links = JSON.parse(await readFile("pdf-links-politic.json", "utf-8"));
const link = links[1];
console.log(link.program);

const res = await fetch(link.url);
const parser = new PDFParse({data: Buffer.from(await res.arrayBuffer())});
const {text} = await parser.getText();

await writeFile("sample-politic.txt", text, "utf-8");
console.log(text.length);