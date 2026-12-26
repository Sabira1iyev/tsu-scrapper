const TITLES = [
    "Associate Professor",
    "Assistant Professor",
    "Professor",
    "Assistant",
]

export function getMissing(p) {
    const missing = [];
    if (!p.firstName) missing.push("first name");
    if (!p.lastName) missing.push("last name");
    if (!p.email) missing.push("email");
    else if (p.emailGuessed) missing.push("email is a guess");
    if (!TITLES.includes(p.title)) missing.push("title");
    if (!p.faculty) missing.push("faculty");
    if (!p.department) missing.push("department");
    if (p.courses.length === 0) missing.push("courses");
    return missing;
}