import {readFile, writeFile} from "node:fs/promises";
import { parse } from "csv-parse/sync";
import { stringify } from "csv-stringify/sync";
import {FIXES, ADD, DROP} from "./fixes-politic.js";

const rows = parse(await readFile("courses-politic.csv", "utf-8"), {columns: true});
const seen = new Set();
const clean = [];

for(const row of [...rows, ...ADD]){
    if(DROP.has(`${row.tsu_id}|${row.course_name}`))continue;

    const course = FIXES[row.course_name] ?? row.course_name;

    const key = `${row.tsu_id}|${course}`;
    if(seen.has(key)) continue;
    seen.add(key);

    clean.push({tsu_id: row.tsu_id, course_name: course});
}

await writeFile("courses-politic-clean.csv", stringify(clean, {header:true}), "utf-8");
console.log("Before:", rows.length, "After:", clean.length);
console.log("Professors:", new Set(clean.map((row) => row.tsu_id)).size);
