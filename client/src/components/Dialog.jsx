import { useEffect, useRef } from "react";

export default function Dialog({
  title,
  children,
  onClose,
  dismissible = true,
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
      className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-2xl border border-line bg-surface p-0 text-fg shadow-xl backdrop:bg-black/50"
    >
      <div className="p-6">
        <h3 className="text-lg font-bold">{title}</h3>
        {children}
      </div>
    </dialog>
  );
}
