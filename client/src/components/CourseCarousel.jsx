import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../utils/api";
import { useCourseSync } from "../hooks/useCourseSync";
import LoadingSpinner from "./LoadingSpinner";
import ErrorMessage from "./ErrorMessage";
import CourseCard from "./CourseCard";
import Icon from "./Icon";

const arrowClass =
  "absolute top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-surface shadow-md transition hover:border-fg/40 md:flex";

export default function CourseCarousel({ limit = 8, title = "Your courses" }) {
  const { version } = useCourseSync();
  const [courses, setCourses] = useState(null);
  const [error, setError] = useState("");
  const rowRef = useRef(null);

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

  const visible = courses.slice(0, limit);
  const scrollable = visible.length > 3;

  const scroll = (dir) => {
    const row = rowRef.current;
    if (row) {
      row.scrollBy({ left: dir * row.clientWidth * 0.8, behavior: "smooth" });
    }
  };

  return (
    <section>
      <h3 className="text-xl font-bold">{title}</h3>
      <Link
        to="/courses"
        className="mt-1 inline-block text-sm font-medium text-muted hover:text-fg hover:underline"
      >
        View all courses →
      </Link>

      <div className="relative mt-4">
        {scrollable && (
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Scroll courses left"
            className={`${arrowClass} -left-4`}
          >
            <Icon name="chevronLeft" className="h-4 w-4" />
          </button>
        )}

        <div
          ref={rowRef}
          className="mx-auto flex w-fit max-w-full snap-x snap-mandatory gap-4 overflow-x-auto px-2 pb-4 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {visible.map((c) => (
            <div key={c._id} className="w-68 shrink-0 snap-start">
              <CourseCard course={c} />
            </div>
          ))}
        </div>

        {scrollable && (
          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Scroll courses right"
            className={`${arrowClass} -right-4`}
          >
            <Icon name="chevronRight" className="h-4 w-4" />
          </button>
        )}
      </div>
    </section>
  );
}
