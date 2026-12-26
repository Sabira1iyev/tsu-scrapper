import { readFile, writeFile } from "node:fs/promises";
import { parse } from "csv-parse/sync";

const FACULTY = "Faculty of Social and Political Sciences";
const TITLES_FiIXES = { "REVIEW: ასისტენტ-პროფესორი": "Assistant Professor" };

const reaCsv = async (file) => parse(await readFile(file, "utf-8"), { columns: true });

const professors = await reaCsv("professor-politic.csv")
const courseRows = await reaCsv("courses-politic-clean.csv");

const courseById = {};

for (const row of courseRows) {
    courseById[row.tsu_id] ??= [];
    courseById[row.tsu_id].push(row.course_name);
}
const result = professors.map((p) => ({
    tsuId: Number(p.tsu_id),
    firstName: p.first_name,
    lastName: p.last_name,
    email: p.email,
    emailGuessed: false,
    title: TITLES_FiIXES[p.title] ?? p.title,
    faculty: FACULTY,
    department: p.department_name,
    originalName: p.original_name,
    courses: courseById[p.tsu_id] ?? [],
}));

await writeFile("import-politic.json", JSON.stringify(result, null, 2), "utf-8");
const noCourse = result.filter((p) => p.courses.length === 0);
console.log("Total:", result.length);
console.log("No course:", noCourse.map((p) => `${p.tusId} ${p.originalName}`));
