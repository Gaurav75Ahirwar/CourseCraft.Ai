import { useState } from "react";

const EXAMPLES = [
  "Intro to React Hooks",
  "Basics of Copyright Law",
  "Python for beginners",
];

export default function PromptForm({
  onSubmit,
  initialText = "",
  submitLabel = "Generate course",
  hint = "Enter to generate · Shift+Enter for a new line",
  compact = false,
}) {
  const [text, setText] = useState(initialText);
  const canSubmit = text.trim().length > 0;

  const submit = () => {
    if (canSubmit) onSubmit(text.trim());
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submit();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="rounded-2xl border border-line bg-surface p-3 shadow-sm transition focus-within:border-fg/40 focus-within:shadow-md">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={compact ? 2 : 3}
          aria-label="What do you want to learn?"
          placeholder="e.g. I want to learn Node.js and build a REST API. I know JavaScript basics."
          className={`max-h-60 w-full resize-none bg-transparent p-2 text-base text-fg placeholder:text-muted/70 focus:outline-none ${
            compact ? "min-h-16" : "min-h-24"
          }`}
        />
        <div className="flex items-center justify-between gap-3 pt-2">
          <span className="hidden pl-2 text-xs text-muted sm:block">
            {hint}
          </span>
          <button
            type="submit"
            disabled={!canSubmit}
            className="ml-auto rounded-xl bg-accent px-5 py-2 text-sm font-semibold text-accent-fg transition hover:brightness-95 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {submitLabel}
          </button>
        </div>
      </div>

      <div
        className={`mt-4 flex flex-wrap gap-2 ${compact ? "justify-center" : ""}`}
      >
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => setText(example)}
            className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-muted transition hover:border-fg/40 hover:text-fg"
          >
            {example}
          </button>
        ))}
      </div>
    </form>
  );
}
