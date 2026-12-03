import { useState } from "react";
import { Outlet } from "react-router-dom";
import SidebarNavigation from "./SidebarNavigation";
import Icon from "../ui/Icon";

export default function Layout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = () => setDrawerOpen(false);

  return (
    <div className="min-h-screen bg-page font-sans text-fg md:flex">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-surface px-4 py-3 md:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open menu"
          className="rounded-lg p-1.5 hover:bg-page"
        >
          <Icon name="menu" />
        </button>
        <span className="text-lg font-extrabold">CourseCraft</span>
      </header>

      {/* Desktop sidebar */}
      <aside className="sticky top-3 m-3 hidden h-[calc(100vh-1.5rem)] w-72 shrink-0 overflow-hidden rounded-2xl border border-line bg-surface shadow-sm md:block">
        <SidebarNavigation />
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={closeDrawer}
            aria-hidden="true"
          />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%] bg-surface shadow-xl">
            <SidebarNavigation onNavigate={closeDrawer} />
          </aside>
        </div>
      )}

      <main className="min-w-0 flex-1 p-4 md:px-10 md:py-8">
        <Outlet />
      </main>
    </div>
  );
}
