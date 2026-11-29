import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../utils/api";
import { countProgress, findResume } from "../utils/progress";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import StatusIcon from "../components/StatusIcon";
import ProgressBar from "../components/ProgressBar";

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

  const { done, total } = countProgress(course);
  const resume = findResume(course);
  const startLabel =
    done === 0 ? "Start course" : done === total ? "Review course" : "Continue";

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

        <div className="mt-6 max-w-md">
          <div className="mb-1.5 flex justify-between text-xs text-muted">
            <span>{course.modules.length} modules</span>
            <span>
              {done} of {total} lessons read
            </span>
          </div>
          <ProgressBar done={done} total={total} />
        </div>

        {total > 0 && (
          <Link
            to={`/courses/${courseId}/module/${resume.mi}/lesson/${resume.li}`}
            className="mt-6 inline-block rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg transition hover:brightness-95 active:scale-[0.98]"
          >
            {startLabel}
          </Link>
        )}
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
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-page"
                  >
                    <StatusIcon status={lesson.status} />
                    <span>
                      <span className="mr-2 text-muted">{li + 1}.</span>
                      {lesson.title}
                    </span>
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
