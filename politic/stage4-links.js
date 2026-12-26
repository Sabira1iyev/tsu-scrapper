import * as cheerio from "cheerio";
import { writeFile } from "node:fs/promises";

const PAGES = [
    { level: "bachelor", url: "https://www.tsu.ge/ka/faculty/322/%E1%83%A1%E1%83%9D%E1%83%AA%E1%83%98%E1%83%90%E1%83%9A%E1%83%A3%E1%83%A0%20%E1%83%93%E1%83%90%20%E1%83%9E%E1%83%9D%E1%83%9A%E1%83%98%E1%83%A2%E1%83%98%E1%83%99%E1%83%A3%E1%83%A0%20%E1%83%9B%E1%83%94%E1%83%AA%E1%83%9C%E1%83%98%E1%83%94%E1%83%A0%E1%83%94%E1%83%91%E1%83%90%E1%83%97%E1%83%90%20%E1%83%A4%E1%83%90%E1%83%99%E1%83%A3%E1%83%9A%E1%83%A2%E1%83%94%E1%83%A2%E1%83%98/page/%E1%83%91%E1%83%90%E1%83%99%E1%83%90%E1%83%9A%E1%83%90%E1%83%95%E1%83%A0%E1%83%98%E1%83%90%E1%83%A2%E1%83%98-" },
    { level: "master", url: "https://www.tsu.ge/ka/faculty/322/%E1%83%A1%E1%83%9D%E1%83%AA%E1%83%98%E1%83%90%E1%83%9A%E1%83%A3%E1%83%A0%20%E1%83%93%E1%83%90%20%E1%83%9E%E1%83%9D%E1%83%9A%E1%83%98%E1%83%A2%E1%83%98%E1%83%99%E1%83%A3%E1%83%A0%20%E1%83%9B%E1%83%94%E1%83%AA%E1%83%9C%E1%83%98%E1%83%94%E1%83%A0%E1%83%94%E1%83%91%E1%83%90%E1%83%97%E1%83%90%20%E1%83%A4%E1%83%90%E1%83%99%E1%83%A3%E1%83%9A%E1%83%A2%E1%83%94%E1%83%A2%E1%83%98/page/%E1%83%9B%E1%83%90%E1%83%92%E1%83%98%E1%83%A1%E1%83%A2%E1%83%A0%E1%83%90%E1%83%A2%E1%83%A3%E1%83%A0%E1%83%90-222-23" },
]

const links = [];

for (const page of PAGES) {
    const res = await fetch(page.url);
    const $ = cheerio.load(await res.text());

    $('a[href$=".pdf"]').each((_, a) => {
        links.push({
            program: $(a).text().trim(),
            level: page.level,
            url: encodeURI($(a).attr("href")),
        })
    })

    console.log(page.level, links.length);
}

await writeFile("pdf-links-politic.json", JSON.stringify(links, null, 2), "utf-8");
