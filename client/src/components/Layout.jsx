import { Outlet, NavLink } from "react-router-dom";

const linkClass = ({ isActive }) =>
  `block rounded-lg px-3 py-2 text-sm font-medium ${
    isActive
      ? "bg-indigo-50 text-indigo-700"
      : "text-slate-600 hover:bg-slate-100"
  }`;

export default function Layout() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 md:flex">
      {/* Mobile top bar */}
      <header className="border-b border-slate-200 bg-white p-4 md:hidden">
        <span className="text-lg font-bold text-indigo-600">
          CourseCraft.ai
        </span>
      </header>

      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-slate-200 bg-white p-4 md:block">
        <h1 className="mb-6 text-xl font-bold text-indigo-600">
          CourseCraft.ai
        </h1>
        <nav className="space-y-1">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
        </nav>
      </aside>

      <main className="flex-1 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
