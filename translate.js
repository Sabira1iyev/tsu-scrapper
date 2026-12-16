const GEO_TO_LATIN = {
    "ა": "a", "ბ": "b", "გ": "g", "დ": "d", "ე": "e", "ვ": "v",
    "ზ": "z", "თ": "t", "ი": "i", "კ": "k", "ლ": "l", "მ": "m",
    "ნ": "n", "ო": "o", "პ": "p", "ჟ": "zh", "რ": "r", "ს": "s",
    "ტ": "t", "უ": "u", "ფ": "p", "ქ": "k", "ღ": "gh", "ყ": "q",
    "შ": "sh", "ჩ": "ch", "ც": "ts", "ძ": "dz", "წ": "ts", "ჭ": "ch",
    "ხ": "kh", "ჯ": "j", "ჰ": "h",
};

const TITLE_MAP = {
    "პროფესორი": "Professor",
    "ასოცირებული პროფესორი": "Associate Professor",
    "ასისტენტ პროფესორი": "Assistant Professor",
    "მოწვეული ლექტორი": "Instructor",
    "ლექტორი": "Instructor",
    "ასისტენტი": "Assistant",
}


export function transliterate(text) {
    return [...text].map(
        (char) => GEO_TO_LATIN[char] ?? char).join("");
}

export function capitalize(word) {
    if (!word) return word;
    const lower = word.toLowerCase();
    return lower[0].toUpperCase() + lower.slice(1);
}

export function toLatineName(fullName) {
    return transliterate(fullName)
        .trim()
        .split(/\s+/)
        .map(capitalize)
        .join(" ");
}

export function mapTitle(raw) {
    if(!raw) return "";
    return TITLE_MAP[raw.trim()] ?? `REVIEW: ${raw.trim()}`;
}