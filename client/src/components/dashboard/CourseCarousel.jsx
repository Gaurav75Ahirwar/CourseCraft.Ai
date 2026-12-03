import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../utils/api";
import { useCourseSync } from "../../hooks/useCourseSync";
import LoadingSpinner from "../ui/LoadingSpinner";
import ErrorMessage from "../ui/ErrorMessage";
import CourseCard from "../course/CourseCard";
import Icon from "../ui/Icon";

const GAP = "1rem";

function Arrow({ direction, enabled, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction < 0 ? "Previous courses" : "Next courses"}
      className={`flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface transition hover:border-fg/40 ${
        enabled ? "" : "invisible"
      }`}
    >
      <Icon
        name={direction < 0 ? "chevronLeft" : "chevronRight"}
        className="h-4 w-4"
      />
    </button>
  );
}

export default function CourseCarousel({ limit = 8, title = "Your courses" }) {
  const { version } = useCourseSync();
  const [courses, setCourses] = useState(null);
  const [error, setError] = useState("");
  const [start, setStart] = useState(0);
  const [perView, setPerView] = useState(3);
  const wrapRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    api
      .getCourses()
      .then((data) => {
        if (!cancelled) setCourses(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [version]);

  const hasCourses = Boolean(courses && courses.length > 0);

  // How many tiles fit, based on the width available
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const observer = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      setPerView(w >= 720 ? 3 : w >= 480 ? 2 : 1);
    });
    observer.observe(el);

    return () => observer.disconnect();
  }, [hasCourses]);

  if (error) return <ErrorMessage message={error} />;
  if (!courses) return <LoadingSpinner text="Loading courses..." />;

  if (courses.length === 0) {
    return (
      <section>
        <h3 className="text-xl font-bold">{title}</h3>
        <p className="mt-2 text-sm text-muted">
          No courses yet. Describe a topic below to create your first one.
        </p>
      </section>
    );
  }

  const items = courses.slice(0, limit);
  const maxStart = Math.max(0, items.length - perView);
  const s = Math.min(start, maxStart);

  return (
    <section>
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-xl font-bold">{title}</h3>
        <div className="flex items-center gap-3">
          <Link
            to="/courses"
            className="text-sm font-medium text-muted hover:text-fg hover:underline"
          >
            View all courses →
          </Link>
          {maxStart > 0 && (
            <div className="flex gap-1.5">
              <Arrow
                direction={-1}
                enabled={s > 0}
                onClick={() => setStart(Math.max(0, s - 1))}
              />
              <Arrow
                direction={1}
                enabled={s < maxStart}
                onClick={() => setStart(Math.min(maxStart, s + 1))}
              />
            </div>
          )}
        </div>
      </div>

      {/* The padding gives hover shadows room; it is too narrow to show a neighbouring tile */}
      <div ref={wrapRef} className="-mx-3 mt-1 overflow-hidden p-3">
        <div
          className="flex transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{
            gap: GAP,
            transform: `translateX(calc((100% + ${GAP}) * ${-s} / ${perView}))`,
          }}
        >
          {items.map((c, i) => (
            <div
              key={c._id}
              inert={i < s || i >= s + perView}
              style={{
                flex: `0 0 calc((100% - ${perView - 1} * ${GAP}) / ${perView})`,
              }}
            >
              <CourseCard course={c} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
