import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { api } from "../../utils/api";
import { renderLessonPdf } from "../../utils/export/lessonPdf";
import { nextFrame } from "../../utils/export/pdf";
import { downloadBlob } from "../../utils/export/download";
import { lessonPdfName } from "../../utils/export/names";
import Dialog from "../ui/Dialog";
import LoadingSpinner from "../ui/LoadingSpinner";

// Finds where a lesson sits in the course
function locate(course, lessonId) {
  for (let mi = 0; mi < course.modules.length; mi++) {
    const mod = course.modules[mi];
    const li = mod.lessons.findIndex((l) => l._id === lessonId);
    if (li !== -1) return { mi, li, mod, lesson: mod.lessons[li] };
  }
  return null;
}

// Downloads one lesson as a PDF from a menu, generating it first if needed
export default function LessonDownload({ courseId, lessonId, onClose }) {
  const [text, setText] = useState("Loading lesson...");
  const [error, setError] = useState("");

  // Keeps the effect from restarting when the parent re-renders with a new onClose
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const scrollY = window.scrollY;
    let scrolled = false;

    (async () => {
      try {
        const course = await api.getCourse(courseId);
        signal.throwIfAborted();

        const found = locate(course, lessonId);
        if (!found) throw new Error("Lesson not found");

        if (!found.lesson.isEnriched) {
          setText("Generating this lesson. This can take a minute...");
        }

        const lesson = await api.generateLesson(lessonId);
        signal.throwIfAborted();

        setText("Preparing your PDF...");
        window.scrollTo(0, 0);
        scrolled = true;
        await nextFrame(); // let the overlay paint before the heavy work starts

        const blob = await renderLessonPdf(
          {
            lesson,
            courseTitle: course.title,
            moduleTitle: `Module ${found.mi + 1} · ${found.mod.title}`,
            lessonTitle: found.lesson.title,
          },
          {
            signal,
            onProgress: (done, total) =>
              setText(`Preparing your PDF · ${done} of ${total} sections`),
          },
        );
        signal.throwIfAborted();

        downloadBlob(
          blob,
          lessonPdfName(found.mi, found.li, found.lesson.title),
        );
        closeRef.current();
      } catch (err) {
        if (err.name === "AbortError") return;
        console.error(err);
        setError("We couldn't create the PDF. Please try again.");
      } finally {
        if (scrolled) window.scrollTo(0, scrollY);
      }
    })();

    return () => controller.abort();
  }, [courseId, lessonId]);

  if (error) {
    return (
      <Dialog title="Download PDF" onClose={onClose}>
        <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-line px-4 py-2 text-sm font-medium transition hover:border-fg/40"
          >
            Close
          </button>
        </div>
      </Dialog>
    );
  }

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-page p-6">
      <div className="w-full max-w-md">
        <LoadingSpinner text={text} />
        <button
          type="button"
          onClick={onClose}
          className="mt-4 rounded-xl border border-line px-4 py-2 text-sm font-medium transition hover:border-fg/40"
        >
          Cancel
        </button>
      </div>
    </div>,
    document.body,
  );
}
