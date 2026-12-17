import * as cheerio from "cheerio";
import { readFile, writeFile } from "node:fs/promises";
import { parse } from "csv-parse/sync";
import { stringify } from "csv-stringify/sync";

const PROFILE_URL = "https://www.tsu.ge/ka/faculty/%E1%83%B0%E1%83%A3%E1%83%9B%E1%83%90%E1%83%9C%E1%83%98%E1%83%A2%E1%83%90%E1%83%A0%E1%83%A3%E1%83%9A%20%E1%83%9B%E1%83%94%E1%83%AA%E1%83%9C%E1%83%98%E1%83%94%E1%83%A0%E1%83%94%E1%83%91%E1%83%90%E1%83%97%E1%83%90%20%E1%83%A4%E1%83%90%E1%83%99%E1%83%A3%E1%83%9A%E1%83%A2%E1%83%94%E1%83%A2%E1%83%98/academic-personal";
const FILE = "professor.csv";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const DEPARTMENT_RULES = [
    ["ხელოვნება", ["ხელოვნების ისტორიისა", "ვიზუალური ხელოვნების", "Art History"]],
    ["ისტორია", ["რუსეთის ისტორიის", "საქართველოს ისტორიის", "მსოფლიო ისტორიის", "არქეოლოგიის", "ეთნოლოგიის"]],
    ["რეგიონული კვლევები", ["აღმოსავლეთმცოდნეობის", "კავკასიოლოგიის", "ამერიკისმცოდნეობის"]],
    ["ქართული ფილოლოგია", ["ქართული ენის", "ქართული ლიტერატურის"]],
    ["უცხოური ენებისა და ზოგადი ფილოლოგია", ["დასავლეთევროპული ენებისა", "კლასიკური ფილოლოგიის", "სლავისტიკის", "თარგმანისა და ლიტერატურული", "შედარებითი ლიტერატურათმცოდნ", "გამოყენებითი ენათმეცნიერების"]],
    ["ფილოსოფია და კულტურა", ["ფილოსოფიის", "კულტურის კვლევების"]],
];

function findDeparment(text) {
    for (const [deparment, keywords] of DEPARTMENT_RULES) {
        if (keywords.some((k) => text.includes(k))) return deparment;
    }
    return "REVIEW";
}

const rows = parse(await readFile(FILE, "utf-8"), { columns: true });
const counts = {};

for (const row of rows) {
    row.department_name ??= "";
    if (row.department_name) continue;

    const res = await fetch(`${PROFILE_URL}/${row.tsu_id}`);
    const $ = cheerio.load(await res.text());
    row.deparment_name = findDeparment($(".text").text());

    counts[row.department_name] = (counts[row.deparment_name] ?? 0) + 1;
    await sleep(500);
}

await writeFile(FILE, stringify(rows, { header: true, quoted: true }), "utf-8");
console.log(counts);