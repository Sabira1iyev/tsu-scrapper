import { read } from "node:fs";
import { readFile } from "node:fs/promises";

const CREDIT = /\d+\s\d+\/\d+\s(სავალდებულო|არჩევითი)/;
const TIME = /\d{1,2}[:.]?\d{2}/;

function splitByCredit(clean) {
    const lines = clean.split("\n").map((l) => l.trim()).filter(Boolean);
    const blocks = [];
    let nameBuf = [];
    let current = null;
    let afterPage = false;
    let pageLines = [];

    for (const line of lines) {

        if (line === "@@PAGE@@") {
            afterPage = true; pageLines = []; continue;
        }
        if (afterPage && current) {
            const role = line.search(/სემინარი|ლექცია/);
            if (role !== -1) {
                const tail = [...pageLines, line.slice(0, role)].join(" ").trim();
                if (tail) current.name += " " + tail;
                afterPage = false;
            }
            else if (!CREDIT.test(line)) {
                pageLines.push(line);
            }
            else {
                afterPage = false;
            }
        }

        const m = line.match(CREDIT);
        if (m) {
            const before = line.slice(0, m.index).trim();
            const name = [...nameBuf.slice(-3), before].join(" ");
            current = { name, text: line };
            blocks.push(current);
            nameBuf = [];
            continue;
        }
        if (current) current.text += " " + line;

        if (TIME.test(line) || line.startsWith("იხ")) {
            nameBuf = [];
        }
        else {
            nameBuf.push(line);
        }
    }
    return blocks;
}

const raw = await readFile("sample-geo.txt", "utf8");
const clean = raw.replace(/\r\n/g, "\n").replace(/-- \d+ of \d+ --/g, "\n@@PAGE@@\n");

const blocks = splitByCredit(clean);
console.log("blocks: ", blocks);
console.log(blocks.map((b) => b.name));