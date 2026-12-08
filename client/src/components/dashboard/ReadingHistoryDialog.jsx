import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { dayHeading } from "../../utils/calendar";
import Dialog from "../ui/Dialog";

export default function ReadingHistoryDialog({ days, focusDay, onClose }) {
  const listRef = useRef(null);
  const keys = [...days.keys()].sort().reverse(); // newest day first

  // Opened from a day in the calendar: bring that day to the top of the list
  useEffect(() => {
    if (!focusDay) return;
    const list = listRef.current;
    const target = list?.querySelector(`[data-day="${focusDay}"]`);
    if (list && target) list.scrollTop = target.offsetTop;
  }, [focusDay]);

  return (
    <Dialog title="Reading history" onClose={onClose} wide>
      <p className="mt-1 text-sm text-muted">
        The lessons you marked as read, by day.
      </p>

      <div
        ref={listRef}
        className="relative mt-4 max-h-[55dvh] space-y-5 overflow-y-auto pr-1"
      >
        {keys.map((key) => {
          const lessons = days.get(key);

          return (
            <section key={key} data-day={key}>
              <h4 className="flex items-baseline justify-between gap-3 border-b border-line pb-1.5 text-sm font-semibold">
                <span>{dayHeading(key)}</span>
                <span className="text-xs font-normal text-muted">
                  {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}
                </span>
              </h4>

              <ul className="mt-2 space-y-1">
                {lessons.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={`/courses/${item.courseId}/module/${item.moduleIndex}/lesson/${item.lessonIndex}`}
                      className="block rounded-lg px-2 py-1.5 transition-colors hover:bg-page"
                    >
                      <span className="line-clamp-2 block text-sm font-medium leading-snug">
                        {item.title}
                      </span>
                      <span className="line-clamp-1 block text-xs text-muted">
                        {item.courseTitle}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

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
