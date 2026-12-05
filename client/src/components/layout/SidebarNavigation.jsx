import { useEffect, useState } from "react";
import { NavLink, Link, useMatch } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { api } from "../../utils/api";
import { countProgress } from "../../utils/progress";
import { getLastCourseId, setLastCourseId } from "../../utils/lastCourse";
import { useTheme } from "../../hooks/useTheme";
import { useCourseSync } from "../../hooks/useCourseSync";
import { useDisplayName } from "../../hooks/useDisplayName";
import Avatar from "../ui/Avatar";
import Icon from "../ui/Icon";
import StatusIcon from "../ui/StatusIcon";
import ProgressBar from "../ui/ProgressBar";
import LessonMenu from "../lesson/LessonMenu";
import Logo from "../ui/Logo";

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? "bg-accent/25 text-fg" : "text-muted hover:bg-page hover:text-fg"
  }`;

function CourseNav({ course, activeM, activeL, onNavigate }) {
  // Only one module is open at a time; the active lesson's module starts open
  const [open, setOpen] = useState(activeM ?? 0);
  const { done, total } = countProgress(course);

  return (
    <div className="mt-6 border-t border-line pt-4">
      <Link
        to={`/courses/${course._id}`}
        onClick={onNavigate}
        title={course.title}
        className="block px-3 text-sm font-bold leading-snug hover:underline"
      >
        <span className="line-clamp-2">{course.title}</span>
      </Link>

      <div className="mt-3 px-3">
        <ProgressBar done={done} total={total} />
        <p className="mt-1.5 text-xs text-muted">
          {done} of {total} lessons read
        </p>
      </div>

      <ul className="mt-3 space-y-1">
        {course.modules.map((mod, mi) => (
          <li key={mod._id}>
            <button
              type="button"
              onClick={() => setOpen(open === mi ? -1 : mi)}
              aria-expanded={open === mi}
              title={mod.title}
              className="flex w-full items-start gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-page"
            >
              <Icon
                name={open === mi ? "chevronDown" : "chevronRight"}
                className="mt-0.5 h-4 w-4 shrink-0 text-muted"
              />
              <span className="line-clamp-2">
                {mi + 1}. {mod.title}
              </span>
            </button>

            {open === mi && (
              <ul className="ml-4 mt-1 space-y-0.5 border-l border-line pl-2">
                {mod.lessons.map((lesson, li) => {
                  const isActive = mi === activeM && li === activeL;
                  return (
                    <li key={lesson._id}>
                      <div
                        className={`group flex items-start rounded-lg ${
                          isActive ? "bg-accent/25" : "hover:bg-page"
                        }`}
                      >
                        <Link
                          to={`/courses/${course._id}/module/${mi}/lesson/${li}`}
                          onClick={onNavigate}
                          title={lesson.title}
                          aria-current={isActive ? "page" : undefined}
                          className={`flex min-w-0 flex-1 items-start gap-2 px-2 py-1.5 text-sm ${
                            isActive
                              ? "font-semibold text-fg"
                              : "text-muted group-hover:text-fg"
                          }`}
                        >
                          <StatusIcon
                            status={lesson.status}
                            className="mt-0.5 h-4 w-4"
                          />
                          <span className="line-clamp-2">
                            {li + 1}. {lesson.title}
                          </span>
                        </Link>
                        <LessonMenu
                          lesson={lesson}
                          courseId={course._id}
                          className="mr-1 mt-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 aria-expanded:opacity-100 [@media(hover:none)]:opacity-100"
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SidebarNavigation({ onNavigate }) {
  const { theme, toggleTheme } = useTheme();
  const { version } = useCourseSync();
  const { isAuthenticated, loginWithRedirect, logout } = useAuth0();
  const displayName = useDisplayName();

  const routeCourseId = useMatch("/courses/:courseId/*")?.params.courseId;
  const lessonMatch = useMatch(
    "/courses/:courseId/module/:moduleIndex/lesson/:lessonIndex",
  );
  const activeM = lessonMatch ? Number(lessonMatch.params.moduleIndex) : null;
  const activeL = lessonMatch ? Number(lessonMatch.params.lessonIndex) : null;

  // Outside a course page, keep showing the course opened last (logged-in users only)
  const courseId = isAuthenticated ? routeCourseId || getLastCourseId() : null;
  const [course, setCourse] = useState(null);

  useEffect(() => {
    if (isAuthenticated && routeCourseId) setLastCourseId(routeCourseId);
  }, [isAuthenticated, routeCourseId]);

  // Reloads when the course changes or when `version` is bumped (e.g. a lesson was marked read)
  useEffect(() => {
    if (!courseId) return;
    let cancelled = false;

    api
      .getCourse(courseId)
      .then((data) => {
        if (!cancelled) setCourse(data);
      })
      .catch(() => {
        if (!cancelled) setCourse(null);
      });

    return () => {
      cancelled = true;
    };
  }, [courseId, version]);

  const shown = course && course._id === courseId ? course : null;

  const themeToggle = (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      }
      className="rounded-lg p-2 text-muted hover:bg-page hover:text-fg"
    >
      <Icon name={theme === "dark" ? "sun" : "moon"} />
    </button>
  );

  const returnTo = window.location.pathname;

  return (
    <div className="flex h-full flex-col">
      <div className="px-4 pb-3 pt-5">
        <Link to="/" onClick={onNavigate} aria-label="CourseCraft home">
          <Logo />
        </Link>
      </div>

      <nav className="space-y-1 px-2">
        <NavLink to="/" end onClick={onNavigate} className={linkClass}>
          <Icon name="home" /> Dashboard
        </NavLink>
        {isAuthenticated && (
          <NavLink to="/courses" end onClick={onNavigate} className={linkClass}>
            <Icon name="book" /> Courses
          </NavLink>
        )}
      </nav>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
        {shown && (
          <CourseNav
            key={`${shown._id}-${activeM}`}
            course={shown}
            activeM={activeM}
            activeL={activeL}
            onNavigate={onNavigate}
          />
        )}
      </div>

      {isAuthenticated ? (
        <div className="group/user flex items-center gap-1 border-t border-line p-2">
          <NavLink
            to="/user"
            end
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-2 transition-colors ${
                isActive ? "bg-accent/25" : "hover:bg-page"
              }`
            }
          >
            <Avatar name={displayName || "?"} />
            <span className="truncate text-sm font-semibold">
              {displayName || "Profile"}
            </span>
          </NavLink>
          <button
            type="button"
            onClick={() =>
              logout({ logoutParams: { returnTo: window.location.origin } })
            }
            aria-label="Log out"
            title="Log out"
            className="rounded-lg p-2 text-muted opacity-0 transition hover:bg-page hover:text-fg focus-visible:opacity-100 group-hover/user:opacity-100 group-focus-within/user:opacity-100 [@media(hover:none)]:opacity-100"
          >
            <Icon name="logout" />
          </button>
          {themeToggle}
        </div>
      ) : (
        <div className="flex items-center gap-2 border-t border-line p-3">
          <button
            type="button"
            onClick={() => loginWithRedirect({ appState: { returnTo } })}
            className="flex-1 rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-fg transition hover:brightness-95 active:scale-[0.98]"
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() =>
              loginWithRedirect({
                appState: { returnTo },
                authorizationParams: { screen_hint: "signup" },
              })
            }
            className="flex-1 rounded-xl border border-line px-3 py-2 text-sm font-semibold transition hover:border-fg/40"
          >
            Sign up
          </button>
          {themeToggle}
        </div>
      )}
    </div>
  );
}
