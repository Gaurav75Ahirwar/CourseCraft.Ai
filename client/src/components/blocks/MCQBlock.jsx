import { useState } from "react";

export default function MCQBlock({ block }) {
  const [selected, setSelected] = useState(null);
  const answered = selected !== null;

  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="font-semibold">{block.question}</p>

      <div className="mt-3 space-y-2">
        {block.options.map((option, i) => {
          let style = "border-slate-200 hover:bg-slate-50";
          if (answered && i === block.answer) {
            style = "border-emerald-400 bg-emerald-50 text-emerald-800";
          } else if (answered && i === selected) {
            style = "border-red-300 bg-red-50 text-red-800";
          }

          return (
            <button
              key={i}
              disabled={answered}
              onClick={() => setSelected(i)}
              className={`block w-full rounded-lg border px-4 py-2 text-left text-sm ${style}`}
            >
              {option}
            </button>
          );
        })}
      </div>

      {answered && (
        <p className="mt-3 text-sm text-slate-600">
          <span className="font-semibold">
            {selected === block.answer ? "Correct. " : "Not quite. "}
          </span>
          {block.explanation}
        </p>
      )}
    </div>
  );
}
