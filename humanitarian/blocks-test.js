import { readFile } from "node:fs/promises";
import { parse } from "csv-parse/sync";

const text = await readFile("sample.txt", "utf-8");
const professors = parse(await readFile("professor.csv", "utf-8"), { columns: true });

const nameToId = new Map();
const ambiguous = new Set();
const pairs = new Map();
const review = [];
let emptyBlocks = 0;

function addKey(key, id) {
    if (nameToId.has(key) && nameToId.get(key) !== id) {
        ambiguous.add(key);
    }
    else {
        nameToId.set(key, id);
    }
}

for (const p of professors) {
    const [first, ...rest] = p.original_name.trim().split(/\s+/);
    const last = rest.join(" ");
    addKey(`${first} ${last}`, p.tsu_id);
    addKey(`${first[0]}. ${last}`, p.tsu_id);
}

const NAME_REGEX = /^\d+\.\s([\s\S]*?)\s(?:\d+\s\d+\/\d+|ლექცია)/;

const clean = text.replace(/\r\n/g, "\n").replace(/-- \d+ of \d+ --/g, " ");
const blocks = clean.split(/\n(?=\d+\.\s)/);
console.log("block count:", blocks.length);
console.log("block 0 \n" + blocks[0].slice(0, 300));
console.log("block 1  \n" + blocks[1]);
console.log("Key: ", nameToId.size, "Ambigious:", [...ambiguous]);



for (const block of blocks.slice(1)) {
    const match = block.match(NAME_REGEX);
    if (!match) continue;
    const course = match[1].replace(/\\/g, "")
        .replace(/\([^)]*ნაკადი[^)]*\)/g, "")
        .replace(/\s+/g, " ")
        .trim();

    const flat = block.replace(/\\/g, "")
        .replace(/\s+/g, " ");
    let found = 0;

    for (const [key, id] of nameToId) {
        if (!flat.includes(key)) continue;
        found++;
        if (ambiguous.has(key)) {
            review.push({ key, course });
            continue;
        }
        pairs.set(`${id}|${course}`, { tsu_id: id, course_name: course });
    }
    if (found === 0) {
        emptyBlocks++;
        console.log("Empty: ", course, "|", flat.slice(0, 200));
    };
}

console.table([...pairs.values()]);
console.log("Pairs:", pairs.size, "Review:", review, "Blocks with no professor: ", emptyBlocks);