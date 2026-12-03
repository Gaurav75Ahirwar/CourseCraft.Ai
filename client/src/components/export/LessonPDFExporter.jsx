import { useState } from "react";
import { createPortal } from "react-dom";
import { renderLessonPdf } from "../../utils/export/lessonPdf";
import { nextFrame } from "../../utils/export/pdf";
import { downloadBlob } from "../../utils/export/download";
import { lessonPdfName } from "../../utils/export/names";
import DownloadButton from "./DownloadButton";
import LoadingSpinner from "../ui/LoadingSpinner";

export default function LessonPDFExporter({
  lesson,
  courseTitle,
  moduleTitle,
  moduleIndex,
  lessonIndex,
  lessonTitle,
}) {
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  const start = async () => {
    const scrollY = window.scrollY;
    setError("");
    setProgress("");
    setExporting(true);

    try {
      window.scrollTo(0, 0);
      await nextFrame(); // let the overlay paint before the heavy work starts

      const blob = await renderLessonPdf(
        { lesson, courseTitle, moduleTitle, lessonTitle },
        {
          onProgress: (done, total) =>
            setProgress(`${done} of ${total} sections`),
        },
      );
      downloadBlob(blob, lessonPdfName(moduleIndex, lessonIndex, lessonTitle));
    } catch (err) {
      console.error(err);
      setError("We couldn't create the PDF. Please try again.");
    } finally {
      window.scrollTo(0, scrollY);
      setExporting(false);
    }
  };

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
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-page p-6">
            <LoadingSpinner
              text={`Preparing your PDF${progress ? ` · ${progress}` : "..."}`}
            />
          </div>,
          document.body,
        )}
    </>
  );
}
