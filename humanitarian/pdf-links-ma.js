import * as cheerio from "cheerio";
import { writeFile } from "node:fs/promises";

const MASTERS_URL = "https://www.tsu.ge/ka/faculty/110/%E1%83%B0%E1%83%A3%E1%83%9B%E1%83%90%E1%83%9C%E1%83%98%E1%83%A2%E1%83%90%E1%83%A0%E1%83%A3%E1%83%9A%20%E1%83%9B%E1%83%94%E1%83%AA%E1%83%9C%E1%83%98%E1%83%94%E1%83%A0%E1%83%94%E1%83%91%E1%83%90%E1%83%97%E1%83%90%20%E1%83%A4%E1%83%90%E1%83%99%E1%83%A3%E1%83%9A%E1%83%A2%E1%83%94%E1%83%A2%E1%83%98/page/%E1%83%9B%E1%83%90%E1%83%92%E1%83%98%E1%83%A1%E1%83%A2%E1%83%A0%E1%83%90%E1%83%A2%E1%83%A3%E1%83%A0%E1%83%90-%E1%83%B0%E1%83%A3%E1%83%9B%E1%83%90%E1%83%9C%E1%83%98%E1%83%A2%E1%83%90%E1%83%A0%E1%83%94%E1%83%91%E1%83%98";

const res = await fetch(MASTERS_URL);
const $ = cheerio.load(await res.text());

const masters_links = $('table a[href$=".pdf"]')
    .map((_, a) => (
        {
            program: $(a).text().trim(),
            url: encodeURI($(a).attr("href"))
        }
    )).get();

const wrong = masters_links.filter(m => decodeURI(m).includes("მაგისტრატურა"));
console.log("Total:", masters_links.length, "Not MA: ", wrong.length);
await writeFile("pdf-links-ma.json", JSON.stringify(masters_links, null, 2), "utf-8");


