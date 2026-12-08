import { useLayoutEffect, useRef, useState } from "react";
import Icon from "../ui/Icon";

export default function PromptBar({ onSubmit, initialText = "" }) {
  const [text, setText] = useState(initialText);
  const ref = useRef(null);
  const canSubmit = text.trim().length > 0;

  // Grow with the text, up to about 5 lines
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
  }, [text]);

  const submit = () => {
    if (canSubmit) onSubmit(text.trim());
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="flex items-end gap-2 rounded-2xl border-2 border-accent bg-surface p-2 shadow-lg ring-4 ring-accent/15 transition focus-within:ring-accent/30 md:border md:border-line md:ring-0 md:focus-within:border-fg/40"
    >
      <textarea
        ref={ref}
        rows={1}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
        aria-label="What do you want to learn?"
        placeholder="What do you want to learn? e.g. Node.js for beginners"
        className="max-h-36 min-h-10 flex-1 resize-none bg-transparent px-3 py-2 text-base text-fg placeholder:text-muted/70 focus:outline-none"
      />
      <button
        type="submit"
        disabled={!canSubmit}
        aria-label="Generate course"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-fg transition hover:brightness-95 active:scale-95 disabled:opacity-40"
      >
        <Icon name="arrowUp" />
      </button>
    </form>
  );
}
