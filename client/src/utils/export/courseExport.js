import { zipSync } from "fflate";
import { api } from "../api";
import { renderLessonPdf } from "./lessonPdf";
import { runPool } from "./pool";
import { lessonFileName, moduleFolderName } from "./names";

const CONCURRENCY = 3; // lessons generated at the same time
const PDF_SCALE = 1.5; // image sharpness inside ZIP files (a single lesson download uses 2)
const PDF_QUALITY = 0.8;

// Flat list of the lessons in a course, or in one module
export function collectLessons(course, moduleIndex = null) {
    return course.modules.flatMap((mod, mi) =>
        moduleIndex !== null && mi !== moduleIndex
            ? []
            : mod.lessons.map((lesson, li) => ({
                id: lesson._id,
                title: lesson.title,
                ready: lesson.isEnriched,
                mi,
                li,
                moduleTitle: mod.title,
            }))
    );
}

// Builds a ZIP of lesson PDFs for a whole course (one folder per module) or for one module.
// generateMissing: generate lessons that don't exist yet; otherwise they are left out.
export async function exportCourseZip({
    course,
    moduleIndex = null,
    generateMissing = false,
    signal,
    onStep,
}) {
    const targets = collectLessons(course, moduleIndex);
    const toFetch = targets.filter((t) => t.ready || generateMissing);
    const generating = toFetch.some((t) => !t.ready);
    const fetchPhase = generating ? "generate" : "load";

    // 1. Get the lesson content (already-saved lessons come back instantly)
    const lessons = new Map();
    let failed = 0;
    let done = 0;
    onStep({ phase: fetchPhase, done: 0, total: toFetch.length });

    await runPool(
        toFetch,
        CONCURRENCY,
        async (t) => {
            try {
                lessons.set(t.id, await api.generateLesson(t.id));
            } catch (err) {
                console.error(err);
                failed += 1;
            }
            done += 1;
            onStep({ phase: fetchPhase, done, total: toFetch.length });
        },
        signal
    );
    signal?.throwIfAborted();

    const included = targets.filter((t) => lessons.has(t.id));
    if (included.length === 0) throw new Error("No lessons could be exported");

    // 2. One PDF per lesson, one after another
    const files = {};
    for (let i = 0; i < included.length; i++) {
        const t = included[i];
        signal?.throwIfAborted();

        const blob = await renderLessonPdf(
            {
                lesson: lessons.get(t.id),
                courseTitle: course.title,
                moduleTitle: `Module ${t.mi + 1} · ${t.moduleTitle}`,
                lessonTitle: t.title,
            },
            { signal, scale: PDF_SCALE, quality: PDF_QUALITY }
        );

        const file = lessonFileName(t.li, t.title);
        const path =
            moduleIndex === null
                ? `${moduleFolderName(t.mi, t.moduleTitle)}/${file}`
                : file;

        files[path] = new Uint8Array(await blob.arrayBuffer());
        onStep({ phase: "pdf", done: i + 1, total: included.length });
    }

    // 3. Zip them (PDFs are already compressed, so just store them)
    const zipped = zipSync(files, { level: 0 });

    return {
        blob: new Blob([zipped], { type: "application/zip" }),
        count: included.length,
        notGenerated: targets.length - toFetch.length,
        failed,
    };
}