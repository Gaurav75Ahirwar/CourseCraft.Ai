import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../utils/api";
import { useCourseSync } from "../hooks/useCourseSync";
import LessonRenderer from "../components/LessonRenderer";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import StatusIcon from "../components/StatusIcon";

const STATUS_LABEL = {
  not_started: "Not started",
  reading: "Reading",
  done: "Read",
};

export default function Lesson() {
  const { courseId, moduleIndex, lessonIndex } = useParams();

  // A new key remounts the page for each lesson, which resets its state
  return (
    <LessonView
      key={`${courseId}-${moduleIndex}-${lessonIndex}`}
      courseId={courseId}
      mi={Number(moduleIndex)}
      li={Number(lessonIndex)}
    />
  );
}

function LessonView({ courseId, mi, li }) {
  const { bump } = useCourseSync();
  const [course, setCourse] = useState(null);
  const [lesson, setLesson] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const courseData = await api.getCourse(courseId);
        const target = courseData.modules[mi]?.lessons[li];
        if (!target) throw new Error("Lesson not found");
        if (!cancelled) setCourse(courseData);

        const lessonData = await api.generateLesson(target._id);
        if (!cancelled) setLesson(lessonData);
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [courseId, mi, li]);

  // Opening a lesson moves it from "not started" to "reading"
  // (prefetched lessons don't count, only the one on screen)
  useEffect(() => {
    if (!lesson || lesson.status !== "not_started") return;

    api
      .updateLesson(lesson._id, { status: "reading" })
      .then(() => {
        setLesson((l) => (l ? { ...l, status: "reading" } : l));
        bump();
      })
      .catch(() => {});
  }, [lesson, bump]);

  const toggleRead = async () => {
    if (!lesson || saving) return;
    const nextStatus = lesson.status === "done" ? "reading" : "done";

    setSaving(true);
    try {
      await api.updateLesson(lesson._id, { status: nextStatus });
      setLesson((l) => ({ ...l, status: nextStatus }));
      bump();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Previous / next lesson across all modules
  const flat = course
    ? course.modules.flatMap((m, mIdx) =>
        m.lessons.map((_, lIdx) => ({ mIdx, lIdx })),
      )
    : [];
  const pos = flat.findIndex((x) => x.mIdx === mi && x.lIdx === li);
  const prev = pos > 0 ? flat[pos - 1] : null;
  const next = pos >= 0 && pos < flat.length - 1 ? flat[pos + 1] : null;

  // Generate the next lesson in the background so "Next" feels instant
  const nextLesson = next ? course.modules[next.mIdx].lessons[next.lIdx] : null;
  const nextId = nextLesson?._id;
  const nextReady = nextLesson ? nextLesson.isEnriched : true;
  const lessonLoaded = lesson !== null;

  useEffect(() => {
    if (!lessonLoaded || !nextId || nextReady) return;
    api.generateLesson(nextId).catch(() => {}); // errors retry when the user opens it
  }, [lessonLoaded, nextId, nextReady]);

  const lessonTitle = course?.modules[mi]?.lessons[li]?.title ?? "";
  const lessonPath = (p) =>
    `/courses/${courseId}/module/${p.mIdx}/lesson/${p.lIdx}`;
  const isDone = lesson?.status === "done";

  return (
    <article className="mx-auto max-w-2xl">
      <Link
        to={`/courses/${courseId}`}
        className="text-sm text-muted transition hover:text-fg"
      >
        ← {course?.title || "Back to course"}
      </Link>

      {course && (
        <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-muted">
          Module {mi + 1} · {course.modules[mi]?.title}
        </p>
      )}
      <h2 className="mt-2 text-3xl font-bold leading-tight tracking-tight">
        {lessonTitle}
      </h2>

      {lesson && (
        <p className="mt-3 flex items-center gap-2 text-sm text-muted">
          <StatusIcon status={lesson.status} />
          {STATUS_LABEL[lesson.status] ?? STATUS_LABEL.not_started}
        </p>
      )}

      <ErrorMessage message={error} />

      {!lesson && !error && (
        <div className="mt-8">
          <LoadingSpinner text="Preparing this lesson. The first time takes a little while..." />
        </div>
      )}

      {lesson && (
        <>
          {lesson.objectives?.length > 0 && (
            <section className="mt-8 rounded-2xl border border-line border-l-4 border-l-accent bg-surface p-5">
              <h3 className="font-semibold">What you'll learn</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
                {lesson.objectives.map((o, i) => (
                  <li key={i}>{o}</li>
                ))}
              </ul>
            </section>
          )}

          {lesson.keyTopics?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {lesson.keyTopics.map((t, i) => (
                <span
                  key={i}
                  className="rounded-full border border-line px-3 py-1 text-xs font-medium text-muted"
                >
                  {t}
                </span>
              ))}
            </div>
          )}

          <LessonRenderer content={lesson.content} />

          {lesson.suggestedReadings?.length > 0 && (
            <section className="mt-12">
              <h3 className="text-xl font-bold">Suggested reading</h3>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted">
                {lesson.suggestedReadings.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </section>
          )}

          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={toggleRead}
              disabled={saving}
              aria-pressed={isDone}
              className={`rounded-xl border px-5 py-2.5 text-sm font-semibold transition active:scale-[0.98] disabled:opacity-60 ${
                isDone
                  ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "border-line hover:border-fg/40"
              }`}
            >
              {isDone ? "✓ Marked as read · Undo" : "Mark as read"}
            </button>
          </div>
        </>
      )}

      {course && (
        <nav className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6 text-sm font-medium">
          {prev ? (
            <Link
              to={lessonPath(prev)}
              className="rounded-xl border border-line px-4 py-2 transition hover:border-fg/40"
            >
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              to={lessonPath(next)}
              className="rounded-xl bg-accent px-4 py-2 font-semibold text-accent-fg transition hover:brightness-95 active:scale-[0.98]"
            >
              Next →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </article>
  );
}
