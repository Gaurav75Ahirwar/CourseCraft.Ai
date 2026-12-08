import { useEffect, useMemo, useState } from "react";
import { api } from "../../utils/api";
import { useCourseSync } from "../../hooks/useCourseSync";
import {
  currentStreak,
  dateKey,
  groupByDay,
  longestStreak,
  monthGrid,
} from "../../utils/calendar";
import Icon from "../ui/Icon";
import LoadingSpinner from "../ui/LoadingSpinner";
import ReadingHistoryDialog from "./ReadingHistoryDialog";

const WEEKDAYS = Array.from({ length: 7 }, (_, i) =>
  new Date(2024, 0, 1 + i).toLocaleDateString(undefined, { weekday: "narrow" }),
);

// Busier days are a stronger yellow
const shade = (n) =>
  n === 0
    ? ""
    : n === 1
      ? "bg-accent/30 hover:bg-accent/45"
      : n <= 3
        ? "bg-accent/65 text-accent-fg hover:bg-accent/80"
        : "bg-accent text-accent-fg hover:brightness-95";

const arrowButton =
  "flex h-8 w-8 items-center justify-center rounded-full border border-line transition hover:border-fg/40 disabled:cursor-not-allowed disabled:opacity-40";

function Stat({ icon, label, value, active }) {
  return (
    <div className="flex flex-1 items-center gap-3 rounded-xl border border-line px-3.5 py-2 sm:flex-none">
      <Icon
        name={icon}
        className={`h-5 w-5 shrink-0 ${active ? "text-amber-500" : "text-muted"}`}
      />
      <div>
        <p className="text-xs text-muted">{label}</p>
        <p className="text-sm font-semibold tabular-nums">
          {value} {value === 1 ? "day" : "days"}
        </p>
      </div>
    </div>
  );
}

export default function LearningCalendar() {
  const { version } = useCourseSync();
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  });
  const [historyOpen, setHistoryOpen] = useState(false);
  const [focusDay, setFocusDay] = useState(null);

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

  if (items === null) {
    return (
      <section>
        <h3 className="mb-4 text-xl font-bold">Learning calendar</h3>
        {failed ? (
          <p className="text-sm text-muted">
            We couldn't load your activity right now.
          </p>
        ) : (
          <LoadingSpinner text="Loading your activity..." />
        )}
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
  const best = longestStreak(days);

  const goToMonth = (offset) =>
    setView(new Date(view.getFullYear(), view.getMonth() + offset, 1));

  const openHistory = (key = null) => {
    setFocusDay(key);
    setHistoryOpen(true);
  };

  return (
    <section>
      <h3 className="mb-4 text-xl font-bold">Learning calendar</h3>

      <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-semibold">{monthLabel}</p>
            <p className="text-xs text-muted">
              {monthCount} {monthCount === 1 ? "lesson" : "lessons"} read
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {!isCurrentMonth && (
              <button
                type="button"
                onClick={() =>
                  setView(new Date(now.getFullYear(), now.getMonth(), 1))
                }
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
            const dayLabel = c.date.toLocaleDateString(undefined, {
              day: "numeric",
              month: "long",
            });

            return (
              <button
                key={c.key}
                type="button"
                disabled={count === 0}
                onClick={() => openHistory(c.key)}
                aria-label={
                  count
                    ? `${dayLabel}, ${count} ${count === 1 ? "lesson" : "lessons"} read. Open history`
                    : dayLabel
                }
                className={`h-10 rounded-lg text-sm font-medium transition-colors sm:h-11 ${
                  count ? "cursor-pointer" : "cursor-default"
                } ${shade(count)} ${isFuture ? "text-muted/50" : ""} ${
                  isToday ? "ring-2 ring-fg/60" : ""
                }`}
              >
                {c.date.getDate()}
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-stretch gap-2 border-t border-line pt-4">
          <Stat
            icon="flame"
            label="Current streak"
            value={streak}
            active={streak > 0}
          />
          <Stat
            icon="trophy"
            label="Longest streak"
            value={best}
            active={best > 0}
          />
          <button
            type="button"
            onClick={() => openHistory()}
            disabled={items.length === 0}
            title={items.length === 0 ? "Nothing read yet" : undefined}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-semibold transition hover:border-fg/40 disabled:cursor-not-allowed disabled:opacity-50 sm:ml-auto sm:w-auto"
          >
            <Icon name="history" className="h-4 w-4" />
            History
          </button>
        </div>
      </div>

      {historyOpen && (
        <ReadingHistoryDialog
          days={days}
          focusDay={focusDay}
          onClose={() => setHistoryOpen(false)}
        />
      )}
    </section>
  );
}
