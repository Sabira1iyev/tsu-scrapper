import { readFile, writeFile } from "node:fs/promises";
import { parse } from "csv-parse/sync";
import { stringify } from "csv-stringify/sync";

const FILE = "professor.csv";
const rows = parse(await readFile(FILE, "utf-8"), { columns: true });

for (const row of rows) {
    row.email_guesseed ??= "";
    if (row.email) continue;

    row.email = `${row.first_name}.${row.last_name}@tsu.ge`.toLowerCase();
    row.email_guesseed = "yes";
    console.log("Guessed: ", row.email);
}

await writeFile(FILE, stringify(rows, { header: true, quoted: true }), "utf-8");