import { readFile } from "node:fs/promises";
import { parse } from "csv-parse/sync";

const rows = parse(await readFile("professor.csv", "utf-8"), { columns: true });

const seen = new Set();
const duplicates = new Set();

for (const row of rows) {
    const email = row.email.trim().toLowerCase();
    if (seen.has(email)) {
        duplicates.add(email);
    }
    else {
        seen.add(email);
    }
}
console.log(duplicates.size === 0 ? "No duplicates" : [...duplicates]);