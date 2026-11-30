import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../utils/api";
import { countProgress, findResume } from "../utils/progress";
import { getLastCourseId } from "../utils/lastCourse";
import { useCourseSync } from "../hooks/useCourseSync";
import ProgressBar from "./ProgressBar";

export default function ContinueCard() {
  const { version } = useCourseSync();
  const [course, setCourse] = useState(null);
  const courseId = getLastCourseId();

  useEffect(() => {
    if (!courseId) return;
    let cancelled = false;

    api
      .getCourse(courseId)
      .then((data) => {
        if (!cancelled) setCourse(data);
      })
      .catch(() => {
        if (!cancelled) setCourse(null); // e.g. the course was deleted
      });

    return () => {
      cancelled = true;
    };
  }, [courseId, version]);

  if (!courseId || !course || course._id !== courseId) return null;

  const { done, total } = countProgress(course);
  if (total === 0) return null;

  const { mi, li } = findResume(course);
  const lesson = course.modules[mi].lessons[li];
  const finished = done === total;

  return (
    <section>
      <h3 className="mb-4 text-center text-xl font-bold">Continue learning</h3>
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 text-left shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted">{course.title}</p>
          <p className="mt-1 line-clamp-1 text-base font-semibold">
            {finished ? "You've finished this course" : lesson.title}
          </p>
          {!finished && (
            <p className="mt-0.5 text-xs text-muted">
              Module {mi + 1} · Lesson {li + 1}
            </p>
          )}
          <div className="mt-3 flex items-center gap-3">
            <div className="flex-1">
              <ProgressBar done={done} total={total} />
            </div>
            <span className="shrink-0 text-xs text-muted">
              {done} / {total} read
            </span>
          </div>
        </div>

        <Link
          to={
            finished
              ? `/courses/${course._id}`
              : `/courses/${course._id}/module/${mi}/lesson/${li}`
          }
          className="shrink-0 rounded-xl bg-accent px-5 py-2.5 text-center text-sm font-semibold text-accent-fg transition hover:brightness-95 active:scale-[0.98]"
        >
          {finished ? "Review course" : done === 0 ? "Start" : "Continue"}
        </Link>
      </div>
    </section>
  );
}
