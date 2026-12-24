import { readFile, writeFile } from "node:fs/promises";
import { parse } from "csv-parse/sync";
import { stringify } from "csv-stringify/sync";
import { PDFParse } from "pdf-parse";
import { read } from "node:fs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAME_REGEX = /^\d+\.?\s+([\s\S]*?)\s(?:\d+\s\d+(?:\/\d+)*|\d+\/\d+|ლექცია)/;
const MA_SPLIT = /\n(?=\d+\.?[ \t]+(?!ლექცია|სემინარი|სავალდებულო|არჩევითი)[\u10D0-\u10FF])/;
const CREDIT = /\d+\s\d+\/\d+\s(სავალდებულო|არჩევითი)/;
const TIME = /\d{1,2}[:.]?\d{2}/;

const SOURCES = [
    { file: "pdf-links.json", split: /\n(?=\d+\.\s)/ },

    { file: "pdf-links-ma.json", split: MA_SPLIT },
];



const professors = parse(await readFile("professor.csv", "utf-8"), { columns: true });
const nameToId = new Map();
const ambiguous = new Set();
let skipped = 0;

function splitByCredit(clean) {
    const lines = clean.split("\n").map((l) => l.trim()).filter(Boolean);
    const blocks = [];
    let nameBuf = [];
    let current = null;
    let afterPage = false;
    let pageLines = [];

    for (const line of lines) {

        if (line === "@@PAGE@@") {
            afterPage = true; pageLines = []; continue;
        }
        if (afterPage && current) {
            const role = line.search(/სემინარი|ლექცია/);
            if (role !== -1) {
                const tail = [...pageLines, line.slice(0, role)].join(" ").trim();
                if (tail) current.name += " " + tail;
                afterPage = false;
            }
            else if (!CREDIT.test(line)) {
                pageLines.push(line);
            }
            else {
                afterPage = false;
            }
        }

        const m = line.match(CREDIT);
        if (m) {
            const before = line.slice(0, m.index).trim();
            const name = [...nameBuf.slice(-3), before].join(" ");
            current = { name, text: line };
            blocks.push(current);
            nameBuf = [];
            continue;
        }
        if (current) current.text += " " + line;

        if (TIME.test(line) || line.startsWith("იხ")) {
            nameBuf = [];
        }
        else {
            nameBuf.push(line);
        }
    }
    return blocks;
}

const hasName = (text, key) => {
    const safe = key.replace(/\./g, "\\.");
    return new RegExp(`(?<![\\u10D0-\\u10FF])${safe}`).test(text);
}

function addKey(key, id) {
    if (nameToId.has(key) && nameToId.get(key) !== id) {
        ambiguous.add(key);
    }
    else {
        nameToId.set(key, id);
    }
}

const ALTASES = {
    "ირინა გველესიანი": "699",
    "ირინა მირიჯანაშვილი": "745",
    "მარიკა ანდრაზაშვილი": "682",
    "თემურ გვიმრაძე": "700",
    "ფატი შეყლაშვილი": "775",
    "ფატმან ანთაძემალაშხია": "685",
    "ქეთევან მარგიანი": "740",
    "თამარ ჭუმბურიძე": "824",
};
for (const [name, id] of Object.entries(ALTASES)) addKey(name, id);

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


const links = [];
const pairs = new Map();
const review = [];
const failed = [];

for (const file of SOURCES) {
    const list = JSON.parse(await readFile(file.file, "utf8"));
    for (const item of list) {
        const obj = typeof item === "string" ? { program: "", url: item } : item;
        links.push({ ...obj, split: file.split });
    }
}
console.log("Total links:", links.length);


for (const [i, link] of links.entries()) {
    console.log(`${i + 1}/${links.length}`, link.program);

    try {
        const text = await pdfToText(link.url);
        const clean = text.replace(/\r\n/g, "\n").replace(/-- \d+ of \d+ --/g, "\n@@PAGE@@\n");


        const toItems = blocks => blocks.map((b => {
            const m = b.match(NAME_REGEX);
            return { name: m ? m[1] : null, text: b };
        }));

        const score = items => items.filter(i => i.name).length;

        const candidates = [
            toItems(clean.split(link.split).slice(1)),
            toItems(clean.split(MA_SPLIT).slice(1)),
            splitByCredit(clean)
        ];

        const items = candidates.reduce((best, c) => score(c) > score(best) * 1.5 ? c : best);
        console.log(" scores:", candidates.map(score).join(" / "));


        for (const item of items) {
            if (!item.name) {
                skipped++;
                if (skipped <= 30) console.log("SKIP:", link.program, JSON.stringify(item.text.slice(0, 200)));
                continue;
            };
            const course = item.name
                .replace(/\\/g, "")
                .replace(/\([^)]*(ნაკადი|ჯგუფი|ვისაც დარჩენილი|ახალ პროგრამაში|პროგრამიდან)[^)]*\)/g, "")
                .replace(/\s+/g, " ")
                .trim()
                .replace(/^[\d\s.]+/, "")
                .replace(/\s(სავალდებ\s?ულო|სავალდებუ\s?ლო|არჩევითი)$/, "")
                .trim();
            const flat = item.text.replace(/\s+/g, " ");

            for (const [key, id] of nameToId) {
                if (!hasName(flat, key)) continue;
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
// console.log("Professor with no course: ", noCourse)