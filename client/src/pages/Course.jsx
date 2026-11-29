import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../utils/api";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";

export default function Course() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getCourse(courseId)
      .then(setCourse)
      .catch((err) => setError(err.message));
  }, [courseId]);

  if (error) return <ErrorMessage message={error} />;
  if (!course) return <LoadingSpinner text="Loading course..." />;

  const lessonCount = course.modules.reduce((n, m) => n + m.lessons.length, 0);

  return (
    <div className="mx-auto max-w-3xl">
      <header>
        <h2 className="text-3xl font-bold tracking-tight">{course.title}</h2>
        <p className="mt-3 leading-relaxed text-muted">{course.description}</p>

        {course.tags?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {course.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-line px-3 py-1 text-xs font-medium text-muted"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-4">
          {lessonCount > 0 && (
            <Link
              to={`/courses/${courseId}/module/0/lesson/0`}
              className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg transition hover:brightness-95 active:scale-[0.98]"
            >
              Start course
            </Link>
          )}
          <span className="text-sm text-muted">
            {course.modules.length} modules · {lessonCount} lessons
          </span>
        </div>
      </header>

      <div className="mt-10 space-y-5">
        {course.modules.map((mod, mi) => (
          <section
            key={mod._id}
            className="rounded-2xl border border-line bg-surface p-5 shadow-sm"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              Module {mi + 1}
            </p>
            <h3 className="mt-1 text-lg font-bold leading-snug">{mod.title}</h3>

            <ul className="mt-3 space-y-0.5">
              {mod.lessons.map((lesson, li) => (
                <li key={lesson._id}>
                  <Link
                    to={`/courses/${courseId}/module/${mi}/lesson/${li}`}
                    className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-page"
                  >
                    <span>
                      <span className="mr-2 text-muted">{li + 1}.</span>
                      {lesson.title}
                    </span>
                    {lesson.isEnriched && (
                      <span className="shrink-0 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        Ready
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
