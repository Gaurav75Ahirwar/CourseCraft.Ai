import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../utils/api";
import { countProgress, findResume } from "../utils/progress";
import { getLastCourseId, setLastCourseId } from "../utils/lastCourse";
import { useCourseSync } from "../hooks/useCourseSync";
import ProgressBar from "./ProgressBar";
import Icon from "./Icon";

export default function ContinueCard() {
  const { version } = useCourseSync();
  const [courses, setCourses] = useState(null);
  const [selectedId, setSelectedId] = useState(getLastCourseId);
  const [course, setCourse] = useState(null);

  // The user's courses, for the picker
  useEffect(() => {
    let cancelled = false;

    api
      .getCourses()
      .then((data) => {
        if (!cancelled) setCourses(data);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [version]);

  // The picked course if it still exists, otherwise the newest one
  const activeId = courses?.some((c) => c._id === selectedId)
    ? selectedId
    : courses?.[0]?._id;

  useEffect(() => {
    if (!activeId) return;
    let cancelled = false;

    api
      .getCourse(activeId)
      .then((data) => {
        if (!cancelled) setCourse(data);
      })
      .catch(() => {
        if (!cancelled) setCourse(null);
      });

    return () => {
      cancelled = true;
    };
  }, [activeId, version]);

  if (!courses || courses.length === 0 || !course || course._id !== activeId) {
    return null;
  }

  const { done, total } = countProgress(course);
  if (total === 0) return null;

  const { mi, li } = findResume(course);
  const lesson = course.modules[mi].lessons[li];
  const finished = done === total;

  const pick = (id) => {
    setSelectedId(id);
    setLastCourseId(id);
  };

  return (
    <section>
      <div className="rounded-2xl border border-line bg-surface p-5 text-left shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          Continue learning
        </p>

        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="relative">
              <select
                value={activeId}
                onChange={(e) => pick(e.target.value)}
                aria-label="Choose a course to continue"
                className="w-full appearance-none truncate rounded-xl border border-line bg-page py-2 pl-3 pr-9 text-sm font-semibold text-fg focus:border-fg/40 focus:outline-none"
              >
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <Icon
                name="chevronDown"
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              />
            </div>

            <p className="mt-3 line-clamp-1 text-base font-semibold">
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
      </div>
    </section>
  );
}
