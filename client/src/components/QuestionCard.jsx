import { useState } from "react";

export default function QuestionCard({ question, onAnswer, onReset }) {
  const [text, setText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim()) onAnswer(text.trim());
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="font-semibold">{question.question}</p>

      {question.options ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {question.options.map((option) => (
            <button
              key={option}
              onClick={() => onAnswer(option)}
              className="rounded-lg border border-indigo-200 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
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
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Next
          </button>
        </form>
      )}

      <button
        onClick={onReset}
        className="mt-4 text-xs text-slate-500 hover:underline"
      >
        Start over
      </button>
    </div>
  );
}
