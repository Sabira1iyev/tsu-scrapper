import * as cheerio from "cheerio";
import { readFile, writeFile } from "node:fs/promises";
import { parse } from "csv-parse/sync";
import { stringify } from "csv-stringify/sync";

const DEPARTMENT_RULES = [
    ["პოლიტიკის მეცნიერება", "Political Science"],
    ["ჟურნალისტიკა", "Journalism and Mass Communication"],
    ["საერთაშორისო ურთიერთობები", "International Relations"],
    ["გეოგრაფია", "Human Geography"],
    ["სოციოლოგია", "Sociology and Social Work"],
    ["ინტერდისციპლინური", "Interdisciplinary"],
];

const PROFILE_URL = "https://www.tsu.ge/ka/faculty/%E1%83%A1%E1%83%9D%E1%83%AA%E1%83%98%E1%83%90%E1%83%9A%E1%83%A3%E1%83%A0%20%E1%83%93%E1%83%90%20%E1%83%9E%E1%83%9D%E1%83%9A%E1%83%98%E1%83%A2%E1%83%98%E1%83%99%E1%83%A3%E1%83%A0%20%E1%83%9B%E1%83%94%E1%83%AA%E1%83%9C%E1%83%98%E1%83%94%E1%83%A0%E1%83%94%E1%83%91%E1%83%90%E1%83%97%E1%83%90%20%E1%83%A4%E1%83%90%E1%83%99%E1%83%A3%E1%83%9A%E1%83%A2%E1%83%94%E1%83%A2%E1%83%98/academic-personal";
const FILE = "professor-politic.csv";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const counts = {};
const rows = parse(await readFile(FILE, "utf-8"), { columns: true });
let found = 0;
let missing = 0;

for (const row of rows) {
    const res = await fetch(`${PROFILE_URL}/${row.tsu_id}`);
    const $ = cheerio.load(await res.text());
    const text = $(".text").text().replace(/\s+/g, " ");

    const rule = DEPARTMENT_RULES.find(([keyword]) => text.includes(keyword));
    row.department_name = rule ? rule[1] : "REVIEW";

    counts[row.department_name] = (counts[row.department_name] ?? 0) + 1;
    console.log(`${row.tsu_id} ${row.last_name}: ${row.department_name}`);
    await sleep(500);
}

await writeFile(FILE, stringify(rows, { header: true, quoted: true }), "utf-8");
console.table(counts);