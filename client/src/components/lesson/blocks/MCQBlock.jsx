import { useState } from "react";

export default function MCQBlock({ block }) {
  const [selected, setSelected] = useState(null);
  const answered = selected !== null;

  return (
    <div className="mt-4 rounded-2xl border border-line bg-surface p-5 shadow-sm">
      <p className="font-semibold leading-snug">{block.question}</p>

      <div className="mt-3 space-y-2">
        {block.options.map((option, i) => {
          let style = "border-line hover:border-fg/40 hover:bg-page";
          if (answered && i === block.answer) {
            style = "border-emerald-500 bg-emerald-500/10";
          } else if (answered && i === selected) {
            style = "border-red-400 bg-red-500/10";
          } else if (answered) {
            style = "border-line text-muted";
          }

          return (
            <button
              key={i}
              disabled={answered}
              onClick={() => setSelected(i)}
              className={`block w-full rounded-xl border px-4 py-2.5 text-left text-sm transition-colors ${style}`}
            >
              {option}
            </button>
          );
        })}
      </div>

      {answered && (
        <p className="mt-4 text-sm leading-relaxed text-muted">
          <span className="font-semibold text-fg">
            {selected === block.answer ? "Correct. " : "Not quite. "}
          </span>
          {block.explanation}
        </p>
      )}
    </div>
  );
}
