import { parse } from "csv-parse/sync";
import { read } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";

const FACULTY = "Faculty of Humanities";

const readCsv = async (file) =>
    parse(await readFile(file, "utf-8"), { columns: true, bom: true, skip_empty_lines: true });

const FIXES = {
    "ისტორიის აღქმა და": "ისტორიის აღქმა და რეპრეზენტაცია, მეხსიერების პოლიტიკა",
    "XIX-XX საუკუნების დასავლეთ ევროპისა და": "XIX-XX საუკუნების დასავლეთ ევროპისა და ამერიკის არქიტექტურა",
}

const BROKEN = /\d{1,2}:\d{2}|\d \d\/\d/;

function cleanCourse(name) {
    const cleaned = name
        .replace(/^(კორპუსი აუდიტორია|კორპუსი აუდიტ\.|აუდიტო რია) 1 /, "")
        .replace(/\s*\(?ჯგ\.\s?\d+\)?/, "")
        .replace(/ \d (სავალდებულო|არჩევითი) \d$/, "")
        .replace(/ ნაკადი I+ \d$/, "")
        .replace(/\) \d$/, ")")
        .replace("არისტოტე- ლე", "არისტოტელე")
        .replace("ფენომენო- ლოგია", "ფენომენოლოგია")
        .trim();
    return FIXES[cleaned] ?? cleaned;
}

const professors = await readCsv("professor.csv");
const courseRows = [
    ...(await readCsv("courses.csv")),
    ...(await readCsv("manual.courses.csv")),
];


const coursesById = new Map();
const dropped = [];

for (const row of courseRows) {
    if (BROKEN.test(row.course_name)) {
        dropped.push(row);
        continue;
    }
    if (!coursesById.has(row.tsu_id)) coursesById.set(row.tsu_id, new Set());
    coursesById.get(row.tsu_id).add(cleanCourse(row.course_name));
}

const result = professors.map((p) => ({
    tsuId: Number(p.tsu_id),
    firstName: p.first_name,
    lastName: p.last_name,
    email: p.email,
    emailGuessed: p.email_guessed === "yes",
    title: p.title,
    faculty: FACULTY,
    department: p.department_name === "REVIEW" ? "" : p.department_name,
    originalName: p.original_name,
    courses: [...(coursesById.get(p.tsu_id) ?? [])],
}));

await writeFile("import.json", JSON.stringify(result, null, 2), "utf-8");

console.log("Professors:", result.lengt);
console.log("Without courses: ", result.filter((p) => p.courses.lengt === 0).length);
console.log("Dropped rows: ", dropped);