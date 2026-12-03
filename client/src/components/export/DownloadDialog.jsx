import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { api } from "../../utils/api";
import { collectLessons, exportCourseZip } from "../../utils/export/courseExport";
import { downloadBlob } from "../../utils/export/download";
import { nextFrame } from "../../utils/export/pdf";
import { courseZipName, moduleZipName } from "../../utils/export/names";
import Dialog from "../ui/Dialog";
import ProgressBar from "../ui/ProgressBar";

const PHASE_LABEL = {
  load: "Loading lessons",
  generate: "Generating lessons",
  pdf: "Building PDFs",
};

export default function DownloadDialog({
  courseId,
  moduleIndex = null,
  onClose,
}) {
  const scope = moduleIndex === null ? "course" : "module";
  const [stage, setStage] = useState("loading"); // loading | choose | working | done | error
  const [course, setCourse] = useState(null);
  const [step, setStep] = useState({ phase: "load", done: 0, total: 0 });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const controllerRef = useRef(null);

  const run = useCallback(
    async (courseData, generateMissing) => {
      const controller = new AbortController();
      controllerRef.current = controller;
      const scrollY = window.scrollY;

      setStage("working");

      try {
        window.scrollTo(0, 0);
        await nextFrame(); // let the progress screen paint before the heavy work starts

        const out = await exportCourseZip({
          course: courseData,
          moduleIndex,
          generateMissing,
          signal: controller.signal,
          onStep: setStep,
        });

        const filename =
          moduleIndex === null
            ? courseZipName(courseData.title)
            : moduleZipName(moduleIndex, courseData.modules[moduleIndex].title);

        downloadBlob(out.blob, filename);
        setResult({ ...out, filename });
        setStage("done");
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error(err);
          setError("We couldn't build the download. Please try again.");
          setStage("error");
        }
      } finally {
        window.scrollTo(0, scrollY);
      }
    },
    [moduleIndex],
  );

  useEffect(() => {
    let cancelled = false;

    api
      .getCourse(courseId)
      .then((data) => {
        if (cancelled) return;
        setCourse(data);

        const lessons = collectLessons(data, moduleIndex);
        if (lessons.length === 0) {
          setError("There are no lessons to download.");
          setStage("error");
        } else if (lessons.every((l) => l.ready)) {
          run(data, false); // everything exists: no question to ask
        } else {
          setStage("choose");
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
        setStage("error");
      });

    return () => {
      cancelled = true;
      controllerRef.current?.abort();
    };
  }, [courseId, moduleIndex, run]);

  const lessons = course ? collectLessons(course, moduleIndex) : [];
  const readyCount = lessons.filter((l) => l.ready).length;
  const missingCount = lessons.length - readyCount;

  if (stage === "working") {
    return createPortal(
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-page p-6">
        <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-lg">
          <p className="font-semibold">{PHASE_LABEL[step.phase]}</p>
          <div className="mt-4">
            <ProgressBar done={step.done} total={step.total} />
          </div>
          <p className="mt-2 text-sm text-muted">
            {step.done} of {step.total}
          </p>
          <p className="mt-3 text-xs text-muted">
            Please keep this tab open. Lessons that are already generated stay
            saved if you cancel.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-5 rounded-xl border border-line px-4 py-2 text-sm font-medium transition hover:border-fg/40"
          >
            Cancel
          </button>
        </div>
      </div>,
      document.body,
    );
  }

  const title = `Download ${scope}`;

  return (
    <Dialog title={title} onClose={onClose} wide centered>
      {stage === "loading" && (
        <p className="mt-3 text-center text-sm text-muted">
          Checking your lessons...
        </p>
      )}

      {stage === "choose" && (
        <>
          <p className="mt-3 text-center text-sm">
            <span className="font-semibold">
              {readyCount} of {lessons.length} lessons are ready.
            </span>{" "}
            <span className="text-muted">
              Lessons are generated the first time they are opened.
            </span>
          </p>

          <div className="mx-auto mt-5 flex w-fit max-w-full flex-col gap-2">
            <button
              type="button"
              onClick={() => run(course, true)}
              className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg transition hover:brightness-95 active:scale-[0.98]"
            >
              Generate the other {missingCount} first
            </button>
            <button
              type="button"
              disabled={readyCount === 0}
              onClick={() => run(course, false)}
              className="rounded-xl border border-line px-5 py-2.5 text-sm font-medium transition hover:border-fg/40 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Download the {readyCount} ready{" "}
              {readyCount === 1 ? "lesson" : "lessons"}
            </button>
          </div>

          <p className="mt-4 text-center text-xs leading-relaxed text-muted">
            Generating can take several minutes and uses your AI generation
            quota. You can cancel at any time, and lessons already generated are
            kept.
          </p>

          <div className="mt-5 flex justify-start">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-line px-4 py-2 text-sm font-medium transition hover:border-fg/40"
            >
              Cancel
            </button>
          </div>
        </>
      )}

      {stage === "done" && result && (
        <>
          <p className="mt-3 text-center text-sm">
            Your download has started:{" "}
            <span className="font-semibold">{result.filename}</span> with{" "}
            {result.count} {result.count === 1 ? "lesson" : "lessons"}.
          </p>
          {result.notGenerated > 0 && (
            <p className="mt-2 text-center text-sm text-muted">
              {result.notGenerated} not-yet-generated{" "}
              {result.notGenerated === 1 ? "lesson was" : "lessons were"} left
              out.
            </p>
          )}
          {result.failed > 0 && (
            <p className="mt-2 text-center text-sm text-muted">
              {result.failed} {result.failed === 1 ? "lesson" : "lessons"} could
              not be generated because the AI service was busy. Try again later.
            </p>
          )}
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-accent px-5 py-2 text-sm font-semibold text-accent-fg transition hover:brightness-95"
            >
              Close
            </button>
          </div>
        </>
      )}

      {stage === "error" && (
        <>
          <p
            role="alert"
            className="mt-3 text-center text-sm text-red-600 dark:text-red-400"
          >
            {error}
          </p>
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-line px-5 py-2 text-sm font-medium transition hover:border-fg/40"
            >
              Close
            </button>
          </div>
        </>
      )}
    </Dialog>
  );
}
