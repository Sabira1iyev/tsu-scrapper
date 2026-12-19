import { readFile, writeFile } from "node:fs/promises";
import { parse } from "csv-parse/sync";
import { stringify } from "csv-stringify/sync";
import { PDFParse } from "pdf-parse";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAME_REGEX = /^\d+\.\s([\s\S]*?)\s(?:\d+\s\d+(?:\/\d+)*|\d+\/\d+|ლექცია)/;

const professors = parse(await readFile("professor.csv", "utf-8"), { columns: true });
const nameToId = new Map();
const ambiguous = new Set();
let skipped = 0;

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

async function pdfToText(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parser = new PDFParse({ data: Buffer.from(await res.arrayBuffer()) });
    const { text } = await parser.getText();
    return text;
}


const links = JSON.parse(await readFile("pdf-links.json", "utf-8"));
const pairs = new Map();
const review = [];
const failed = [];

for (const [i, link] of links.entries()) {
    console.log(`${i + 1}/${links.length}`, link.program);

    try {
        const text = await pdfToText(link.url);
        const clean = text.replace(/\r\n/g, "\n").replace(/-- \d+ of \d+ --/g, " ");
        const blocks = clean.split(/\n(?=\d+\.\s)/).slice(1);

        for (const block of blocks) {
            const match = block.match(NAME_REGEX);
            if (!match || !match[1]) {
                skipped++;
                if (skipped <= 30) console.log("SKIP:", link.program, JSON.stringify(block.slice(0, 200)));
                continue;
            };
            const course = match[1]
                .replace(/\\/g, "")
                .replace(/\([^)]*(ნაკადი|ჯგუფი)[^)]*\)/g, "")
                .replace(/\s+/g, " ")
                .trim();
            const flat = block.replace(/\s+/g, " ");

            for (const [key, id] of nameToId) {
                if (!flat.includes(key)) continue;
                if (ambiguous.has(key)) {
                    review.push({ key, course, program: link.program });
                    continue;
                }
                pairs.set(`${id}|${course}`, { tsu_id: id, course_name: course });
            }
        }
    }
    catch (error) {
        failed.push({ program: link.program, error: error.message });
    }
    await sleep(500);
}

const withCourse = new Set([...pairs.values()].map((p) => p.tsu_id));
const noCourse = professors.filter((p) => !withCourse.has(p.tsu_id));
console.log("Professors without courses: ", noCourse.length);

await writeFile("courses.csv", stringify([...pairs.values()], { header: true, quoted: true }), "utf-8");
console.log("Pairs: ", pairs.size);
console.log("Review:", review);
console.log("Failed: ", failed);
console.log("Skipped blocks:", skipped);