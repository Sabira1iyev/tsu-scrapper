import { readFile } from "node:fs/promises";
import { getMissing } from "./get-missing.js";

const professors = JSON.parse(await readFile("import.json", "utf-8"));
const checked = professors.map((p) => ({ ...p, missing: getMissing(p) }));

const ready = checked.filter((p) => p.missing.length === 0);
const incomplete = checked.filter((p) => p.missing.length > 0);

console.log("Ready:", ready.length);
console.log("Incomplete:", incomplete.length);
console.log(incomplete.map((p) => ({
    id: p.tsuId,
    name: `${p.firstName} ${p.lastName}`,
    missing: p.missing.join(", "),
})))
