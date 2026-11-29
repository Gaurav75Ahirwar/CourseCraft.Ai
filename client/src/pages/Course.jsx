import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../utils/api";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";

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

  return (
    <div className="mx-auto max-w-3xl">
      <h2 className="text-3xl font-bold">{course.title}</h2>
      <p className="mt-2 text-slate-600">{course.description}</p>

      <div className="mt-3 flex flex-wrap gap-2">
        {course.tags?.map((tag) => (
          <span
            key={tag}
            className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-8 space-y-6">
        {course.modules.map((mod, mi) => (
          <section
            key={mod._id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h3 className="font-semibold">
              Module {mi + 1}: {mod.title}
            </h3>
            <ul className="mt-3 space-y-1">
              {mod.lessons.map((lesson, li) => (
                <li key={lesson._id}>
                  <Link
                    to={`/courses/${courseId}/module/${mi}/lesson/${li}`}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
                  >
                    <span>
                      {li + 1}. {lesson.title}
                    </span>
                    {lesson.isEnriched && (
                      <span className="text-xs text-emerald-600">Ready</span>
                    )}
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
