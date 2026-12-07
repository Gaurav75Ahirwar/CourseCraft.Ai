import { useEffect, useRef, useState } from "react";
import { api } from "../../utils/api";
import { mergeWavBlobs } from "../../utils/audio";
import { downloadBlob } from "../../utils/export/download";
import { runPool } from "../../utils/export/pool";
import { lessonAudioName } from "../../utils/export/names";
import { locateLesson } from "../../utils/export/locate";
import Dialog from "../ui/Dialog";
import ExportOverlay from "./ExportOverlay";

// Downloads a lesson's Hinglish audio as one file, generating whatever is missing first
export default function LessonAudioDownload({ courseId, lessonId, onClose }) {
  const [text, setText] = useState("Loading lesson...");
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [error, setError] = useState("");

  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    (async () => {
      try {
        const course = await api.getCourse(courseId);
        signal.throwIfAborted();

        const found = locateLesson(course, lessonId);
        if (!found) throw new Error("Lesson not found");

        if (!found.lesson.isEnriched) {
          setText("Generating this lesson. This can take a minute...");
        }
        await api.generateLesson(lessonId);
        signal.throwIfAborted();

        setText("Writing the Hinglish script...");
        const { parts } = await api.getAudioScript(lessonId);
        signal.throwIfAborted();

        setText("Generating the audio. This takes a few minutes.");
        setProgress({ done: 0, total: parts.length });

        const blobs = new Array(parts.length);
        let done = 0;
        let failure = null;

        await runPool(
          parts.map((_, i) => i),
          2,
          async (i) => {
            try {
              blobs[i] = await api.getAudioPart(lessonId, i);
            } catch (err) {
              failure = failure ?? err;
              return;
            }
            done += 1;
            setProgress({ done, total: parts.length });
          },
          signal,
        );
        signal.throwIfAborted();

        if (failure || blobs.some((b) => !b)) {
          throw failure ?? new Error("The audio could not be generated.");
        }

        setText("Putting it together...");
        const merged = await mergeWavBlobs(blobs);
        signal.throwIfAborted();

        downloadBlob(
          merged,
          lessonAudioName(found.mi, found.li, found.lesson.title),
        );
        closeRef.current();
      } catch (err) {
        if (err.name === "AbortError") return;
        console.error(err);
        setError(
          err.message || "We couldn't generate the audio. Please try again.",
        );
      }
    })();

    return () => controller.abort();
  }, [courseId, lessonId]);

  if (error) {
    return (
      <Dialog title="Download audio" onClose={onClose}>
        <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-line px-4 py-2 text-sm font-medium transition hover:border-fg/40"
          >
            Close
          </button>
        </div>
      </Dialog>
    );
  }

  return (
    <ExportOverlay
      title="Download audio"
      text={text}
      done={progress.done}
      total={progress.total}
      hint="Please keep this screen open. Audio that is already generated stays saved if you cancel."
      onCancel={onClose}
    />
  );
}
