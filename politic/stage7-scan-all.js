import { parse } from "csv-parse/sync";
import { readFile, writeFile } from "node:fs/promises";
import { stringify } from "csv-stringify/sync";
import { PDFParse } from "pdf-parse";


const START = /\n(?=\d{1,2}\.?\s+(?!სტ\.|სტუდ|სავალ|არჩევი|სპეც|ლექცია|სემინარი|ორშ|სამშ|ოთხშ|ხუთშ|პარასკ|შაბათ|დან\s)[ა-ჰ„"])/;
const NAME = /^\d{1,2}\.?\s+([\s\S]*?)\s+\d{1,2}\s+(?:\d{1,2}\s*[\/-]\s*\d|სავალდ|არჩ|სპეც|სტ\.|სტუდ)/;

const ALTASES = { 8564: "ლადო ნაფეტვარიძე", 8441: "ნათია ფარცხალაძე", 542: "ლელა გაფრინდაშვილ", };
const squash = (s) => s.replace(/\s+/g, " ").trim();
const rows = parse(await readFile("professor-politic.csv", "utf-8"), { columns: true });
const links = JSON.parse(await readFile("pdf-links-politic.json", "utf-8"));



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

async function readPdf(url) {
    const res = await fetch(url);
    const parser = new PDFParse({ data: Buffer.from(await res.arrayBuffer()) });
    const { text } = await parser.getText();
    return text.replace(/\r/g, "").replace(/-- \d+ of \d+ --/g, "");
}

const report = [];
const found = new Set();
const seen = new Set();
const courseRows = [];

for (const link of links) {
    const text = await readPdf(link.url);
    let courses = 0;
    let skipped = 0;
    let pairs = 0;

    for (const block of text.split(START)) {
        if (!NAME.test(block)) {
            skipped++;
            continue;
        }

        courses++;
        const blockText = squash(block);
        const teachers = rows.filter((row) => hasName(blockText, ALTASES[row.tsu_id] ?? row.original_name));
        pairs += teachers.length;
        teachers.forEach((t) => found.add(t.tsu_id));

        const course = squash(block.match(NAME)[1]);
        
        for (const t of teachers) {
            const key = `${t.tsu_id}|${course}`;
            if (seen.has(key)) continue;
            seen.add(key);
            courseRows.push({ tsu_id: t.tsu_id, course_name: course });
        }
    }
    report.push({ program: link.program.slice(0, 40), level: link.level, courses, skipped, pairs });
}

console.log(report);
console.log("Professors with a course: ", found.size, "/", rows.length);
console.log("Found:", found.size, "/", rows.length);

await writeFile("courses-politic.csv", stringify(courseRows, { header: true }), "utf-8");
console.log("Rows:", rows.length);



