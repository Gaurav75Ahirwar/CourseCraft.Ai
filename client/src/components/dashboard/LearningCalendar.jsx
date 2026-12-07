import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../utils/api";
import { useCourseSync } from "../../hooks/useCourseSync";
import {
  currentStreak,
  dateKey,
  groupByDay,
  monthGrid,
} from "../../utils/calendar";
import Icon from "../ui/Icon";
import LoadingSpinner from "../ui/LoadingSpinner";

const WEEKDAYS = Array.from({ length: 7 }, (_, i) =>
  new Date(2024, 0, 1 + i).toLocaleDateString(undefined, { weekday: "narrow" }),
);

// Busier days are a stronger yellow
const shade = (n) =>
  n === 0
    ? "hover:bg-page"
    : n === 1
      ? "bg-accent/30 hover:bg-accent/45"
      : n <= 3
        ? "bg-accent/65 text-accent-fg"
        : "bg-accent text-accent-fg";

const arrowButton =
  "flex h-8 w-8 items-center justify-center rounded-full border border-line transition hover:border-fg/40 disabled:cursor-not-allowed disabled:opacity-40";

export default function LearningCalendar() {
  const { version } = useCourseSync();
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  });
  const [selected, setSelected] = useState(() => dateKey(new Date()));

  useEffect(() => {
    let cancelled = false;

    api
      .getActivity()
      .then((data) => {
        if (!cancelled) {
          setItems(data);
          setFailed(false);
        }
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [version]);

  const days = useMemo(() => groupByDay(items ?? []), [items]);

  if (items === null && !failed) {
    return (
      <section>
        <h3 className="mb-4 text-xl font-bold">Learning calendar</h3>
        <LoadingSpinner text="Loading your activity..." />
      </section>
    );
  }

  if (items === null) {
    return (
      <section>
        <h3 className="mb-4 text-xl font-bold">Learning calendar</h3>
        <p className="text-sm text-muted">
          We couldn't load your activity right now.
        </p>
      </section>
    );
  }

  const now = new Date();
  const todayKey = dateKey(now);
  const isCurrentMonth =
    view.getFullYear() === now.getFullYear() &&
    view.getMonth() === now.getMonth();
  const cells = monthGrid(view.getFullYear(), view.getMonth());
  const monthLabel = view.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  const monthCount = cells.reduce(
    (n, c) => n + (c.inMonth ? (days.get(c.key)?.length ?? 0) : 0),
    0,
  );
  const streak = currentStreak(days, now);

  const goToMonth = (offset) => {
    setView(new Date(view.getFullYear(), view.getMonth() + offset, 1));
    setSelected(null);
  };

  const goToToday = () => {
    setView(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelected(todayKey);
  };

  const selectedItems = selected ? (days.get(selected) ?? []) : [];
  const selectedDate = selected
    ? (() => {
        const [y, m, d] = selected.split("-").map(Number);
        return new Date(y, m - 1, d);
      })()
    : null;

  return (
    <section>
      <h3 className="mb-4 text-xl font-bold">Learning calendar</h3>

      <div className="grid gap-4 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold">{monthLabel}</p>
            <div className="flex items-center gap-1.5">
              {!isCurrentMonth && (
                <button
                  type="button"
                  onClick={goToToday}
                  className="mr-1 text-xs font-medium text-muted hover:text-fg hover:underline"
                >
                  Today
                </button>
              )}
              <button
                type="button"
                onClick={() => goToMonth(-1)}
                aria-label="Previous month"
                className={arrowButton}
              >
                <Icon name="chevronLeft" className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => goToMonth(1)}
                disabled={isCurrentMonth}
                aria-label="Next month"
                className={arrowButton}
              >
                <Icon name="chevronRight" className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
            {WEEKDAYS.map((d, i) => (
              <span key={i} className="pb-1 text-xs font-medium text-muted">
                {d}
              </span>
            ))}

            {cells.map((c) => {
              if (!c.inMonth) return <span key={c.key} />;

              const count = days.get(c.key)?.length ?? 0;
              const isFuture = c.key > todayKey;
              const isToday = c.key === todayKey;
              const isSelected = c.key === selected;
              const dayLabel = c.date.toLocaleDateString(undefined, {
                day: "numeric",
                month: "long",
              });

              return (
                <button
                  key={c.key}
                  type="button"
                  disabled={isFuture}
                  onClick={() => setSelected(c.key)}
                  aria-pressed={isSelected}
                  aria-label={
                    count
                      ? `${dayLabel}, ${count} ${count === 1 ? "lesson" : "lessons"} read`
                      : dayLabel
                  }
                  className={`aspect-square rounded-lg text-sm font-medium transition-colors disabled:cursor-default disabled:text-muted/50 ${shade(
                    count,
                  )} ${isToday ? "ring-2 ring-fg/60" : ""} ${
                    isSelected
                      ? "outline outline-2 outline-offset-1 outline-fg"
                      : ""
                  }`}
                >
                  {c.date.getDate()}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            <div>
              <p className="text-2xl font-bold tabular-nums">{streak}</p>
              <p className="text-xs text-muted">
                {streak === 1 ? "day streak" : "day streak"}
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums">{monthCount}</p>
              <p className="text-xs text-muted">
                read in {view.toLocaleDateString(undefined, { month: "long" })}
              </p>
            </div>
          </div>

          <div className="mt-5 border-t border-line pt-4">
            {items.length === 0 ? (
              <p className="text-sm text-muted">
                Mark a lesson as read and it will show up here.
              </p>
            ) : selectedDate ? (
              <>
                <p className="text-sm font-semibold">
                  {selectedDate.toLocaleDateString(undefined, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                </p>
                {selectedItems.length === 0 ? (
                  <p className="mt-2 text-sm text-muted">
                    No lessons read on this day.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-1">
                    {selectedItems.map((item) => (
                      <li key={item.id}>
                        <Link
                          to={`/courses/${item.courseId}/module/${item.moduleIndex}/lesson/${item.lessonIndex}`}
                          className="block rounded-lg px-2 py-2 transition-colors hover:bg-page"
                        >
                          <span className="line-clamp-2 block text-sm font-medium leading-snug">
                            {item.title}
                          </span>
                          <span className="line-clamp-1 block text-xs text-muted">
                            {item.courseTitle} ·{" "}
                            {new Date(item.completedAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <p className="text-sm text-muted">
                Pick a day to see what you read.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
