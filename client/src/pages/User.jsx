import { useEffect, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { api } from "../utils/api";
import { useProfile } from "../hooks/useProfile";
import Avatar from "../components/ui/Avatar";
import UsernameDialog from "../components/auth/UsernameDialog";

export default function User() {
  const { user, logout } = useAuth0();
  const { profile, saveUsername } = useProfile();
  const [stats, setStats] = useState(null);
  const [editing, setEditing] = useState(false);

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

  const username = profile?.username || "";
  const email = profile?.email || user?.email || "";

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <h2 className="text-3xl font-bold tracking-tight">Profile</h2>

      <div className="flex items-center gap-5 rounded-2xl border border-line bg-surface p-5 shadow-sm">
        <Avatar name={username || email} className="h-16 w-16 text-2xl" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-bold">
            {username || "No username yet"}
          </p>
          {email && <p className="truncate text-sm text-muted">{email}</p>}
        </div>
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="shrink-0 rounded-xl border border-line px-4 py-2 text-sm font-medium transition hover:border-fg/40"
        >
          Change username
        </button>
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

      {editing && (
        <UsernameDialog
          initialValue={username}
          onSave={saveUsername}
          onClose={() => setEditing(false)}
        />
      )}
    </div>
  );
}
