import { useEffect, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { api } from "../utils/api";

export default function User() {
  const { user, logout } = useAuth0();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let cancelled = false;

    api
      .getCourses()
      .then((courses) => {
        if (cancelled) return;
        setStats({
          courses: courses.length,
          lessons: courses.reduce((n, c) => n + c.lessonCount, 0),
          read: courses.reduce((n, c) => n + c.doneCount, 0),
        });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const name = user?.name || user?.email || "Learner";

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <h2 className="text-3xl font-bold tracking-tight">Profile</h2>

      <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm">
        {user?.picture ? (
          <img
            src={user.picture}
            alt=""
            referrerPolicy="no-referrer"
            className="h-16 w-16 rounded-full"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-xl font-bold text-accent-fg">
            {name[0].toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate text-lg font-bold">{name}</p>
          {user?.email && (
            <p className="truncate text-sm text-muted">{user.email}</p>
          )}
        </div>
      </div>

      {stats && (
        <dl className="grid grid-cols-3 gap-4">
          {[
            ["Courses", stats.courses],
            ["Lessons", stats.lessons],
            ["Lessons read", stats.read],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-2xl border border-line bg-surface p-4 text-center shadow-sm"
            >
              <dd className="text-2xl font-bold">{value}</dd>
              <dt className="mt-1 text-xs text-muted">{label}</dt>
            </div>
          ))}
        </dl>
      )}

      <button
        type="button"
        onClick={() =>
          logout({ logoutParams: { returnTo: window.location.origin } })
        }
        className="rounded-xl border border-line px-5 py-2.5 text-sm font-semibold transition hover:border-fg/40"
      >
        Log out
      </button>
    </div>
  );
}
