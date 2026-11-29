import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "./Icon";

export default function ActionMenu({
  items,
  label = "More actions",
  className = "",
}) {
  const [pos, setPos] = useState(null); // null means closed
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const close = useCallback(() => setPos(null), []);

  const toggle = () => {
    if (pos) return close();
    const r = buttonRef.current.getBoundingClientRect();
    const openUp = window.innerHeight - r.bottom < 180;
    setPos({
      right: window.innerWidth - r.right,
      ...(openUp
        ? { bottom: window.innerHeight - r.top + 4 }
        : { top: r.bottom + 4 }),
    });
  };

  useEffect(() => {
    if (!pos) return;

    menuRef.current?.querySelector("button")?.focus();

    const onPointerDown = (e) => {
      const inside =
        menuRef.current?.contains(e.target) ||
        buttonRef.current?.contains(e.target);
      if (!inside) close();
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        close();
        buttonRef.current?.focus();
      }
    };

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);

    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [pos, close]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={pos !== null}
        className={`rounded-lg p-1.5 text-muted transition hover:bg-page hover:text-fg ${className}`}
      >
        <Icon name="more" className="h-4 w-4" />
      </button>

      {pos &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{ position: "fixed", ...pos }}
            className="z-50 min-w-44 overflow-hidden rounded-xl border border-line bg-surface p-1 shadow-lg"
          >
            {items.map((item) => (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  close();
                  item.onClick();
                }}
                className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-page ${
                  item.danger ? "text-red-600 dark:text-red-400" : ""
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
