import { useEffect, useRef } from "react";

export default function Dialog({
  title,
  children,
  onClose,
  dismissible = true,
  wide = false,
  centered = false,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(e) => {
        if (!dismissible) e.preventDefault(); // Esc does nothing
      }}
      onClick={(e) => {
        if (dismissible && e.target === ref.current) onClose(); // click on the backdrop
      }}
      className={`m-auto rounded-2xl border border-line bg-surface p-0 text-fg shadow-xl backdrop:bg-black/50 ${
        wide
          ? "w-[min(30rem,calc(100%-2rem))]"
          : "w-[min(26rem,calc(100%-2rem))]"
      }`}
    >
      <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-6">
        <h3
          className={
            centered ? "text-center text-2xl font-bold" : "text-lg font-bold"
          }
        >
          {title}
        </h3>
        {children}
      </div>
    </dialog>
  );
}
