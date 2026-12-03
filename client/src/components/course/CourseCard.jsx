import { Link } from "react-router-dom";
import ProgressBar from "../ui/ProgressBar";
import CourseMenu from "./CourseMenu";

const REVEAL =
  "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 aria-expanded:opacity-100 [@media(hover:none)]:opacity-100";

export default function CourseCard({ course: c }) {
  return (
    <div className="group relative flex h-full flex-col rounded-2xl border border-line bg-surface text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-fg/30 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <Link to={`/courses/${c._id}`} className="flex flex-1 flex-col p-5">
        <p className="line-clamp-2 pr-8 text-base font-bold leading-snug">
          {c.title}
        </p>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
          {c.description}
        </p>

        <div className="mt-auto space-y-3 pt-4">
          {c.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {c.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-page px-2.5 py-0.5 text-xs text-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
          {c.lessonCount > 0 && (
            <div>
              <ProgressBar done={c.doneCount} total={c.lessonCount} />
              <p className="mt-1.5 text-xs text-muted">
                {c.doneCount} of {c.lessonCount} lessons read
              </p>
            </div>
          )}
        </div>
      </Link>

      <CourseMenu course={c} className={`absolute right-2 top-2 ${REVEAL}`} />
    </div>
  );
}
