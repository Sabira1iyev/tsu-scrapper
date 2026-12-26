import { readFile } from "node:fs/promises";

const START = /\n(?=\d{1,2}\s+[ა-ჰ])/;
const NAME = /^\d{1,2}\s+([\s\S]*?)\s+\d\s+\d/;

const text = await readFile("sample-politic.txt", "utf-8");
const clean = text.replace(/\r/g, "").replace(/--, \d+ of \d+ --/g, "");
const blocks = clean.split(START);

let count = 0;
for (const block of blocks) {
    const match = block.match(NAME);
    if (!match) {
        console.log("SKIP:", block.trim().slice(0, 40));
        continue;
    }
    count++;
    console.log(count, match[1].replace(/\s+/g, " "));
}