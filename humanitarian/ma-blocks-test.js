import { readFile } from "node:fs/promises";

const raw = await readFile("sample-ma.txt", "utf8");

const clean = raw.replace(/\r\n/g, "\n")
    .replace(/-- \d+ of \d+ --/g, "");


const BLOCK_SPLIT = /\n(?=\d+\.?\s+[\u10D0-\u10FF])/;
const blocks = clean.split(BLOCK_SPLIT);

const courseBlocks = blocks.slice(1);
console.log("Blocks:", courseBlocks.length);

const NAME_REGEX = /^\d+\.?\s+([\s\S]*?)\s(?:\d+\s\d+(?:\/\d+)*|\d+\/\d+|ლექცია)/;

for (const block of courseBlocks) {
    const match = block.match(NAME_REGEX);
    if (!match) {
        console.log("SKIP", JSON.stringify(block.slice(0, 80)));
        continue;
    }
    const name = match[1].replace(/\s+/g, " ").trim();
    console.log("-", name);
}