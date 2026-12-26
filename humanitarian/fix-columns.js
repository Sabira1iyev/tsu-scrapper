import { readFile, writeFile } from "node:fs/promises";
import { parse } from "csv-parse/sync";
import { stringify } from "csv-stringify/sync";
import { read, write } from "node:fs";
import { count } from "node:console";

const FILE = "professor.csv";

const DEPARTMENT_EN = {
    "ისტორია": "History",
    "ხელოვნება": "Art History",
    "რეგიონული კვლევები": "Regional Studies",
    "ქართული ფილოლოგია": "Georgian Philology",
    "უცხოური ენებისა და ზოგადი ფილოლოგია": "Foreign Languages and General Philology",
    "ფილოსოფია და კულტურა": "Philosophy and Culture",
};

const rows = parse(await readFile(FILE, "utf8"), { columns: true });

const fixed = rows.map(({ email_guesseed, deparment_name, department_name, ...rest }) => ({
    ...rest,
    email_guessed: email_guesseed ?? "",
    department_name: DEPARTMENT_EN[deparment_name] ?? deparment_name,
}));

const counts = {};
for (const r of fixed) {
    counts[r.department_name] = (counts[r.department_name] ?? 0) + 1;
}

await writeFile(FILE, stringify(fixed, {header: true, quoted:true}), "utf-8");
console.table(counts);