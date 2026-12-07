import { useRef, useState } from "react";
import { renderLessonPdf } from "../../utils/export/lessonPdf";
import { nextFrame } from "../../utils/export/pdf";
import { downloadBlob } from "../../utils/export/download";
import { lessonPdfName } from "../../utils/export/names";
import DownloadButton from "./DownloadButton";
import ExportOverlay from "./ExportOverlay";

export default function LessonPDFExporter({
  lesson,
  courseTitle,
  moduleTitle,
  moduleIndex,
  lessonIndex,
  lessonTitle,
}) {
  const controllerRef = useRef(null);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [error, setError] = useState("");

  const start = async () => {
    const controller = new AbortController();
    controllerRef.current = controller;
    const scrollY = window.scrollY;

    setError("");
    setProgress({ done: 0, total: 0 });
    setExporting(true);

    try {
      window.scrollTo(0, 0);
      await nextFrame(); // let the progress screen paint before the heavy work starts

      const blob = await renderLessonPdf(
        { lesson, courseTitle, moduleTitle, lessonTitle },
        {
          signal: controller.signal,
          onProgress: (done, total) => setProgress({ done, total }),
        },
      );
      downloadBlob(blob, lessonPdfName(moduleIndex, lessonIndex, lessonTitle));
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error(err);
        setError("We couldn't create the PDF. Please try again.");
      }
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
          className="w-full text-center text-sm text-red-600 dark:text-red-400"
        >
          {error}
        </span>
      )}

      {exporting && (
        <ExportOverlay
          title="Preparing your PDF"
          text={
            progress.total
              ? `${progress.done} of ${progress.total} sections`
              : "Getting started..."
          }
          done={progress.done}
          total={progress.total}
          onCancel={() => controllerRef.current?.abort()}
        />
      )}
    </>
  );
}
