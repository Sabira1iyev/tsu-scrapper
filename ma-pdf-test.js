import {writeFile} from "node:fs/promises";
import { parse } from "node:path";
import { PDFParse } from "pdf-parse";

const MA_PDF_URL = "https://tsu.ge/assets/media/files/75/2026-2027%20%E1%83%A1%E1%83%90%E1%83%A1%E1%83%AC%E1%83%90%E1%83%95%E1%83%9A%E1%83%9D%20%E1%83%AC%E1%83%9A%E1%83%98%E1%83%A1%20%E1%83%A8%E1%83%94%E1%83%9B%E1%83%9D%E1%83%93%E1%83%92%E1%83%9D%E1%83%9B%E1%83%90/%E1%83%9B%E1%83%90%E1%83%92%E1%83%98%E1%83%A1%E1%83%A2%E1%83%A0%E1%83%90%E1%83%A2%E1%83%A3%E1%83%A0%E1%83%90/amerikismcodneoba.pdf";
const res = await fetch(MA_PDF_URL);
if(!res.ok){
    throw new Error(res.status);
}

const buffer = Buffer.from(await res.arrayBuffer());
const parser = new PDFParse({data: buffer});
const result = await parser.getText()
await parser.destroy();

await writeFile("sample-ma.txt", result.text, "utf-8");


