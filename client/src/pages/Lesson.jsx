import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../utils/api";
import LessonRenderer from "../components/LessonRenderer";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";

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
  const [course, setCourse] = useState(null);
  const [lesson, setLesson] = useState(null);
  const [error, setError] = useState("");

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

  return (
    <article className="mx-auto max-w-3xl">
      <Link
        to={`/courses/${courseId}`}
        className="text-sm text-indigo-600 hover:underline"
      >
        ← {course?.title || "Back to course"}
      </Link>

      {course && (
        <p className="mt-4 text-xs font-medium uppercase tracking-wide text-slate-500">
          Module {mi + 1}: {course.modules[mi]?.title}
        </p>
      )}
      <h2 className="mt-1 text-3xl font-bold">{lessonTitle}</h2>

      <ErrorMessage message={error} />

      {!lesson && !error && (
        <div className="mt-6">
          <LoadingSpinner text="Preparing this lesson. The first time takes a little while..." />
        </div>
      )}

      {lesson && (
        <>
          {lesson.objectives?.length > 0 && (
            <section className="mt-6 rounded-xl bg-indigo-50 p-5">
              <h3 className="font-semibold text-indigo-900">
                What you'll learn
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-indigo-900">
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
                  className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                >
                  {t}
                </span>
              ))}
            </div>
          )}

          <LessonRenderer content={lesson.content} />

          {lesson.suggestedReadings?.length > 0 && (
            <section className="mt-10">
              <h3 className="text-xl font-bold">Suggested reading</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                {lesson.suggestedReadings.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {course && (
        <nav className="mt-10 flex justify-between border-t border-slate-200 pt-6 text-sm font-medium">
          {prev ? (
            <Link
              to={lessonPath(prev)}
              className="text-indigo-600 hover:underline"
            >
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              to={lessonPath(next)}
              className="text-indigo-600 hover:underline"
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
