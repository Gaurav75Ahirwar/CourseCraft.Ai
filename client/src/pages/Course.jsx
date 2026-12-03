import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../utils/api";
import { countProgress, courseStage, findResume } from "../utils/progress";
import { useCourseSync } from "../hooks/useCourseSync";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import ErrorMessage from "../components/ui/ErrorMessage";
import StatusIcon from "../components/ui/StatusIcon";
import ProgressBar from "../components/ui/ProgressBar";
import CourseMenu from "../components/course/CourseMenu";
import ModuleMenu from "../components/course/ModuleMenu";
import LessonMenu from "../components/lesson/LessonMenu";

const REVEAL =
  "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 aria-expanded:opacity-100 [@media(hover:none)]:opacity-100";

export default function Course() {
  const { courseId } = useParams();
  const { version } = useCourseSync();
  const [course, setCourse] = useState(null);
  const [error, setError] = useState("");
  const START_LABEL = {
    not_started: "Start course",
    in_progress: "Resume course",
    finished: "Review course",
  };

  // Reloads when the course changes or when something is renamed, deleted or marked read
  useEffect(() => {
    let cancelled = false;

    api
      .getCourse(courseId)
      .then((data) => {
        if (!cancelled) setCourse(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [courseId, version]);

  if (error) return <ErrorMessage message={error} />;
  if (!course) return <LoadingSpinner text="Loading course..." />;

  const { done, total } = countProgress(course);
  const resume = findResume(course);
  const startLabel = START_LABEL[courseStage(course)];

  return (
    <div className="mx-auto max-w-3xl">
      <header>
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-3xl font-bold tracking-tight">{course.title}</h2>
          <CourseMenu course={course} className="mt-1.5" />
        </div>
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
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Module {mi + 1}
                </p>
                <h3 className="mt-1 text-lg font-bold leading-snug">
                  {mod.title}
                </h3>
              </div>
              <ModuleMenu mod={mod} courseId={courseId} moduleIndex={mi} />
            </div>

            <ul className="mt-3 space-y-0.5">
              {mod.lessons.map((lesson, li) => (
                <li
                  key={lesson._id}
                  className="group flex items-center rounded-xl transition-colors hover:bg-page"
                >
                  <Link
                    to={`/courses/${courseId}/module/${mi}/lesson/${li}`}
                    className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2.5 text-sm"
                  >
                    <StatusIcon status={lesson.status} />
                    <span>
                      <span className="mr-2 text-muted">{li + 1}.</span>
                      {lesson.title}
                    </span>
                  </Link>
                  <LessonMenu
                    lesson={lesson}
                    courseId={courseId}
                    className={`mr-2 ${REVEAL}`}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
