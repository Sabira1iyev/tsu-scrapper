import * as cheerio from "cheerio"
import { writeFile } from "node:fs/promises";
import { toLatineName, mapTitle } from "../translate.js";


const BASE_URL = "https://www.tsu.ge/ka/faculty/177/%E1%83%A1%E1%83%9D%E1%83%AA%E1%83%98%E1%83%90%E1%83%9A%E1%83%A3%E1%83%A0%20%E1%83%93%E1%83%90%20%E1%83%9E%E1%83%9D%E1%83%9A%E1%83%98%E1%83%A2%E1%83%98%E1%83%99%E1%83%A3%E1%83%A0%20%E1%83%9B%E1%83%94%E1%83%AA%E1%83%9C%E1%83%98%E1%83%94%E1%83%A0%E1%83%94%E1%83%91%E1%83%90%E1%83%97%E1%83%90%20%E1%83%A4%E1%83%90%E1%83%99%E1%83%A3%E1%83%9A%E1%83%A2%E1%83%94%E1%83%A2%E1%83%98/academic-personal"
const COLUMNS = ["tsu_id", "first_name", "last_name", "email", "title", "department_id", "original_name"]

function swapName(fullName) {
    const [lastName, ...rest] = fullName.trim().split(/\s+/);
    return `${rest.join(" ")} ${lastName}`;
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const staff = [];
let page = 1;
let lastFirstId = null;

while (true) {
    const res = await fetch(`${BASE_URL}?page=${page}`);
    const $ = cheerio.load(await res.text());
    const members = $(".staff-member");

    if (members.length === 0) break;

    const firstId = members.first().find("a.title").attr("href");
    if (firstId === lastFirstId) break;
    lastFirstId = firstId;

    members.each((i, el) => {
        const link = $(el).find("a.title");
        staff.push(
            {
                tsuId: link.attr("href")?.split("/").pop() ?? null,
                fullName: swapName(link.text()),
                position: $(el).find(".position").text().trim() || null,
            });
    });
    console.log(`Page ${page}: ${members.length} staff`);
    page++;
    await sleep(500);
}
console.log("Total:", staff.length);

const toCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

const rows = staff.map((s) => {
    const [first, ...rest] = toLatineName(s.fullName).split(" ");
    return [s.tsuId, first, rest.join(" "), "", mapTitle(s.position), "", s.fullName];
});

const csv = [COLUMNS, ...rows].map((r) => r.map(toCell).join(",")).join("\n");
await writeFile("professor-politic.csv", "" + csv, "utf-8");
console.log("Saved professor.csv");
