// Makes text safe to use as a file or folder name on Windows, macOS and Linux
export function safeName(text, max = 60) {
    // eslint-disable-next-line no-control-regex
    const illegal = /[\\/:*?"<>|\u0000-\u001f]+/g;

    const clean = (text || "")
        .replace(illegal, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, max)
        .trim()
        .replace(/[. ]+$/, "");

    return clean || "Untitled";
}

// M3L4. Lesson title.pdf
export const lessonPdfName = (mi, li, title) =>
    `M${mi + 1}L${li + 1}. ${safeName(title, 90)}.pdf`;

// M3. Module title.zip
export const moduleZipName = (mi, title) =>
    `M${mi + 1}. ${safeName(title, 90)}.zip`;

// Course title.zip
export const courseZipName = (title) => `${safeName(title, 90)}.zip`;

// Inside a course ZIP:  3. Module title / 4. Lesson title.pdf
export const moduleFolderName = (mi, title) => `${mi + 1}. ${safeName(title)}`;
export const lessonFileName = (li, title) => `${li + 1}. ${safeName(title)}.pdf`;

// M3L4. Lesson title (Hinglish).wav
export const lessonAudioName = (mi, li, title) =>
    `M${mi + 1}L${li + 1}. ${safeName(title, 90)} (Hinglish).wav`;