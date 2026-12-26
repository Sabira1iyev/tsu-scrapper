import { parse } from "csv-parse/sync";
import { readFile } from "node:fs/promises";


const START = /\n(?=\d{1,2}\s+[ა-ჰ])/;
const NAME = /^\d{1,2}\s+([\s\S]*?)\s+\d\s+\d/;

const ALTASES = { 8564: "ლადო ნაფეტვარიძე" };
const squash = (s) => s.replace(/\s+/g, " ").trim();
const rows = parse(await readFile("professor-politic.csv", "utf-8"), { columns: true });

function hasName(blockText, fullName) {
    const [first, ...rest] = fullName.split(" ");
    const last = rest.join(" ");
    const shortFirst = first.replace(/ი$/, "");
    const variants = [
        `${first} ${last}`,
        `${shortFirst} ${last}`,
        `${last} ${shortFirst}`,
        `${first[0]}. ${last}`,
    ];
    return variants.some((name) => blockText.includes(name));
};

const text = await readFile("sample-politic.txt", "utf-8");
const clean = text.replace(/\r/g, "").replace(/--, \d+ of \d+ --/g, "");
const blocks = clean.split(START);

let pairs = 0;
for (const block of blocks) {
    const match = block.match(NAME);
    if (!match) {
        continue;
    }

    const course = squash(match[1]);
    const blockText = squash(block);
    const teachers = rows.filter((row) => hasName(blockText, ALTASES[row.tsu_id] ?? row.original_name));

    pairs += teachers.length;
    console.log(course, "->", teachers.map((t) => t.original_name).join(", ") || "NOBODY");
}
console.log("Pairs:", pairs);