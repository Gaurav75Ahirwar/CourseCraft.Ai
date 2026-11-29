import { useState } from "react";

export default function QuestionCard({ question, onAnswer, onReset }) {
  const [text, setText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim()) onAnswer(text.trim());
  };

  return (
    <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
      <p className="text-lg font-semibold">{question.question}</p>

      {question.options ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {question.options.map((option) => (
            <button
              key={option}
              onClick={() => onAnswer(option)}
              className="rounded-xl border border-line px-4 py-2 text-sm font-medium transition hover:border-accent hover:bg-accent/15 active:scale-[0.98]"
            >
              {option}
            </button>
          ))}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="flex-1 rounded-xl border border-line bg-page px-3 py-2 text-sm text-fg focus:border-fg/40 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-fg transition hover:brightness-95 active:scale-[0.98] disabled:opacity-40"
          >
            Next
          </button>
        </form>
      )}

      <button
        onClick={onReset}
        className="mt-5 text-xs text-muted hover:text-fg hover:underline"
      >
        Start over
      </button>
    </div>
  );
}
