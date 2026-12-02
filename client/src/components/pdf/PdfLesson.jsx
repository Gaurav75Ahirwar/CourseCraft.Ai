const LETTERS = "ABCDEFGH";

// Bullets are drawn by hand: html2canvas renders native list markers with no gap
function Bullets({ items, className = "" }) {
  return (
    <ul className={`space-y-1 ${className}`}>
      {items.map((item, i) => (
        <li key={i} className="flex gap-2">
          <span aria-hidden="true">•</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

// Every element marked data-pdf-block becomes one image in the PDF.
// data-pdf-keep: stays with what follows. data-pdf-break: starts a new page.
// data-pdf-lines: a paragraph that may be split between pages.
export default function PdfLesson({
  lesson,
  courseTitle,
  moduleTitle,
  lessonTitle,
}) {
  // The first heading repeats the lesson title
  const blocks = lesson.content.filter(
    (b, i) => !(i === 0 && b.type === "heading"),
  );
  const body = blocks.filter((b) => b.type !== "mcq");
  const quiz = blocks.filter((b) => b.type === "mcq");

  return (
    <>
      <div data-pdf-block>
        {courseTitle && (
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {courseTitle}
          </p>
        )}
        {moduleTitle && (
          <p className="mt-1 text-xs text-muted">{moduleTitle}</p>
        )}
        <h1 className="mt-3 text-4xl font-bold leading-tight tracking-tight">
          {lessonTitle}
        </h1>
      </div>

      {lesson.objectives?.length > 0 && (
        <div data-pdf-block className="mt-6 rounded-xl border border-line p-5">
          <p className="font-semibold">What you'll learn</p>
          <Bullets
            items={lesson.objectives}
            className="mt-2 text-[15px] leading-relaxed text-muted"
          />
        </div>
      )}

      {lesson.keyTopics?.length > 0 && (
        <p data-pdf-block className="mt-4 text-sm leading-relaxed text-muted">
          <span className="font-semibold text-fg">Key topics: </span>
          {lesson.keyTopics.join(" · ")}
        </p>
      )}

      {body.map((b, i) => {
        switch (b.type) {
          case "heading":
            return (
              <h2
                key={i}
                data-pdf-block
                data-pdf-keep
                className="mt-8 text-2xl font-bold leading-snug"
              >
                {b.text}
              </h2>
            );
          case "paragraph":
            return (
              <p
                key={i}
                data-pdf-block
                data-pdf-lines
                className="mt-3 whitespace-pre-line font-serif text-[17px] leading-8"
              >
                {b.text}
              </p>
            );
          case "code":
            return (
              <div
                key={i}
                data-pdf-block
                className="mt-4 overflow-hidden rounded-lg border border-line bg-[#f1f4f9]"
              >
                <div className="border-b border-line px-4 py-1.5 font-mono text-xs uppercase tracking-wide text-muted">
                  {b.language || "code"}
                </div>
                <pre className="whitespace-pre-wrap px-4 py-3 font-mono text-[13px] leading-6 text-[#1e293b] [overflow-wrap:anywhere]">
                  {b.text}
                </pre>
              </div>
            );
          case "video":
            return (
              <div
                key={i}
                data-pdf-block
                className="mt-4 rounded-lg border border-line px-4 py-3 text-sm"
              >
                <span className="font-semibold">Recommended video: </span>
                <span className="text-muted">
                  {b.query} (search on YouTube)
                </span>
              </div>
            );
          default:
            return null;
        }
      })}

      {lesson.suggestedReadings?.length > 0 && (
        <>
          <h2
            data-pdf-block
            data-pdf-keep
            className="mt-10 text-2xl font-bold leading-snug"
          >
            Suggested reading
          </h2>
          <div data-pdf-block className="mt-3">
            <Bullets
              items={lesson.suggestedReadings}
              className="text-[15px] text-muted"
            />
          </div>
        </>
      )}

      {quiz.length > 0 && (
        <>
          {/* The quiz starts on its own page... */}
          <h2
            data-pdf-block
            data-pdf-break
            data-pdf-keep
            className="text-2xl font-bold leading-snug"
          >
            Check your understanding
          </h2>

          {quiz.map((q, qi) => (
            <div
              key={qi}
              data-pdf-block
              className="mt-4 rounded-xl border border-line p-4"
            >
              <p className="font-semibold leading-snug">
                {qi + 1}. {q.question}
              </p>
              <ul className="mt-2 space-y-1 text-[15px]">
                {q.options.map((o, oi) => (
                  <li key={oi} className="flex gap-2">
                    <span className="w-5 shrink-0 font-semibold text-muted">
                      {LETTERS[oi]}.
                    </span>
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* ...and the answer key on the page after it */}
          <h2
            data-pdf-block
            data-pdf-break
            data-pdf-keep
            className="text-2xl font-bold leading-snug"
          >
            Answer key
          </h2>
          <div
            data-pdf-block
            className="mt-3 space-y-3 text-[15px] leading-relaxed"
          >
            {quiz.map((q, qi) => (
              <p key={qi}>
                <span className="font-semibold">
                  {qi + 1}. {LETTERS[q.answer]}.
                </span>{" "}
                {q.options[q.answer]}{" "}
                <span className="text-muted">{q.explanation}</span>
              </p>
            ))}
          </div>
        </>
      )}
    </>
  );
}
