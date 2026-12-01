import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "./Icon";

export default function Dropdown({
  value,
  options,
  onChange,
  label,
  className = "",
}) {
  const [pos, setPos] = useState(null); // null means closed
  const buttonRef = useRef(null);
  const listRef = useRef(null);
  const close = useCallback(() => setPos(null), []);
  const selected = options.find((o) => o.value === value);

  const toggle = () => {
    if (pos) return close();
    const r = buttonRef.current.getBoundingClientRect();
    const openUp = window.innerHeight - r.bottom < 280;
    setPos({
      left: r.left,
      minWidth: Math.max(r.width, 260),
      maxWidth: Math.min(420, window.innerWidth - r.left - 16),
      ...(openUp
        ? { bottom: window.innerHeight - r.top + 4 }
        : { top: r.bottom + 4 }),
    });
  };

  useEffect(() => {
    if (!pos) return;

    listRef.current?.querySelector('[aria-selected="true"]')?.focus();

    const onPointerDown = (e) => {
      const inside =
        listRef.current?.contains(e.target) ||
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

  const onListKeyDown = (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = [...listRef.current.querySelectorAll("button")];
    const i = items.indexOf(document.activeElement);
    const next =
      e.key === "ArrowDown"
        ? (i + 1) % items.length
        : (i - 1 + items.length) % items.length;
    items[next]?.focus();
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={pos !== null}
        className={`flex max-w-full items-center gap-2 rounded-lg text-left transition-colors hover:text-muted ${className}`}
      >
        <span className="truncate">{selected?.label}</span>
        <Icon
          name="chevronDown"
          className={`h-4 w-4 shrink-0 text-muted transition-transform ${
            pos ? "rotate-180" : ""
          }`}
        />
      </button>

      {pos &&
        createPortal(
          <div
            ref={listRef}
            role="listbox"
            aria-label={label}
            onKeyDown={onListKeyDown}
            style={{ position: "fixed", ...pos }}
            className="z-50 max-h-64 overflow-y-auto rounded-xl border border-line bg-surface p-1 shadow-lg"
          >
            {options.map((o) => (
              <button
                key={o.value}
                type="button"
                role="option"
                aria-selected={o.value === value}
                onClick={() => {
                  close();
                  onChange(o.value);
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-page ${
                  o.value === value ? "font-semibold" : ""
                }`}
              >
                <span className="line-clamp-2">{o.label}</span>
                {o.value === value && (
                  <Icon name="check" className="h-4 w-4 shrink-0" />
                )}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
