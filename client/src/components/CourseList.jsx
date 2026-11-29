import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../utils/api";
import LoadingSpinner from "./LoadingSpinner";
import ErrorMessage from "./ErrorMessage";

export default function CourseList() {
  const [courses, setCourses] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getCourses()
      .then(setCourses)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <ErrorMessage message={error} />;
  if (!courses) return <LoadingSpinner text="Loading courses..." />;
  if (courses.length === 0) return null;

  return (
    <section className="mt-12">
      <h3 className="mb-3 text-lg font-semibold">Your courses</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {courses.map((c) => (
          <Link
            key={c._id}
            to={`/courses/${c._id}`}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-indigo-300"
          >
            <p className="font-semibold">{c.title}</p>
            <p className="mt-1 line-clamp-2 text-sm text-slate-600">
              {c.description}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
