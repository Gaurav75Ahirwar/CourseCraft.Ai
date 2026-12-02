import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { exportElementToPdf, pdfFilename } from "../utils/pdf";
import DownloadButton from "./DownloadButton";
import LoadingSpinner from "./LoadingSpinner";
import PdfLesson from "./pdf/PdfLesson";

// The PDF is always light, whatever theme the app is using
const LIGHT_TOKENS = {
  "--page": "#ffffff",
  "--surface": "#ffffff",
  "--fg": "#12203a",
  "--muted": "#5b6678",
  "--line": "#dde3ea",
};

export default function LessonPDFExporter({
  lesson,
  courseTitle,
  moduleTitle,
  lessonTitle,
}) {
  const rootRef = useRef(null);
  const scrollRef = useRef(0);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  const start = () => {
    scrollRef.current = window.scrollY;
    setError("");
    setProgress("");
    setExporting(true);
  };

  useEffect(() => {
    if (!exporting) return;
    const controller = new AbortController();

    (async () => {
      try {
        window.scrollTo(0, 0);
        await exportElementToPdf(rootRef.current, {
          filename: pdfFilename(lessonTitle),
          signal: controller.signal,
          onProgress: (done, total) =>
            setProgress(`${done} of ${total} sections`),
        });
      } catch (err) {
        if (err.name === "AbortError") return;
        console.error(err);
        setError("We couldn't create the PDF. Please try again.");
      }

      if (!controller.signal.aborted) {
        window.scrollTo(0, scrollRef.current);
        setExporting(false);
      }
    })();

    return () => controller.abort();
  }, [exporting, lessonTitle]);

  return (
    <>
      <DownloadButton onClick={start} busy={exporting} />

      {error && (
        <span
          role="alert"
          className="basis-full text-center text-sm text-red-600 dark:text-red-400"
        >
          {error}
        </span>
      )}

      {exporting &&
        createPortal(
          <>
            <div
              ref={rootRef}
              aria-hidden="true"
              className="bg-white font-sans text-fg"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: 720,
                ...LIGHT_TOKENS,
              }}
            >
              <PdfLesson
                lesson={lesson}
                courseTitle={courseTitle}
                moduleTitle={moduleTitle}
                lessonTitle={lessonTitle}
              />
            </div>

            <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-page p-6">
              <LoadingSpinner
                text={`Preparing your PDF${progress ? ` · ${progress}` : "..."}`}
              />
            </div>
          </>,
          document.body,
        )}
    </>
  );
}
