import { useEffect, useRef, useState } from "react";
import { api } from "../../utils/api";
import { mergeWavBlobs } from "../../utils/audio";
import { downloadBlob } from "../../utils/export/download";
import Icon from "../ui/Icon";
import ProgressBar from "../ui/ProgressBar";

export default function HinglishPlayer({ lessonId, fileName }) {
  const audioRef = useRef(null);
  const urlRef = useRef(null);
  const blobsRef = useRef(new Map()); // part index -> Promise<Blob>
  const countRef = useRef(0);

  const [status, setStatus] = useState("idle"); // idle | preparing | playing | paused | done | error
  const [parts, setParts] = useState([]);
  const [index, setIndex] = useState(0);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  // Stop playing and free the audio when leaving the lesson
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio?.pause();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  const loadPart = (i) => {
    if (!blobsRef.current.has(i)) {
      const promise = api.getAudioPart(lessonId, i);
      promise.catch(() => blobsRef.current.delete(i)); // allows a retry after a failure
      blobsRef.current.set(i, promise);
    }
    return blobsRef.current.get(i);
  };

  const playPart = async (i) => {
    const audio = audioRef.current;
    const blob = await loadPart(i);

    const url = URL.createObjectURL(blob);
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = url;
    audio.src = url;
    setIndex(i);

    try {
      await audio.play();
      setStatus("playing");
    } catch (err) {
      if (err.name !== "NotAllowedError") throw err;
      setStatus("paused"); // the browser wants a tap on Play
    }

    // Prepare the next part while this one plays
    if (i + 1 < countRef.current) loadPart(i + 1).catch(() => {});
  };

  const start = async () => {
    setMessage("");
    setStatus("preparing");

    try {
      const { parts: texts } = await api.getAudioScript(lessonId);
      countRef.current = texts.length;
      setParts(texts);
      await playPart(0);
    } catch (err) {
      setMessage(err.message);
      setStatus("error");
    }
  };

  const handleEnded = async () => {
    const next = index + 1;
    if (next >= countRef.current) {
      setStatus("done");
      return;
    }

    try {
      await playPart(next);
    } catch (err) {
      setMessage(err.message);
      setStatus("error");
    }
  };

  const toggle = () => {
    const audio = audioRef.current;
    if (status === "playing") {
      audio.pause();
      setStatus("paused");
    } else {
      audio
        .play()
        .then(() => setStatus("playing"))
        .catch(() => {});
    }
  };

  const replay = () => {
    playPart(0).catch((err) => {
      setMessage(err.message);
      setStatus("error");
    });
  };

  const stop = () => {
    audioRef.current.pause();
    setStatus("idle");
    setIndex(0);
  };

  const download = async () => {
    setSaving(true);
    setMessage("");

    try {
      const blobs = [];
      for (let i = 0; i < countRef.current; i++) blobs.push(await loadPart(i));
      downloadBlob(await mergeWavBlobs(blobs), fileName);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  const smallButton =
    "rounded-xl border border-line px-3 py-1.5 text-xs font-medium transition hover:border-fg/40 disabled:opacity-60";

  return (
    <>
      <audio ref={audioRef} onEnded={handleEnded} hidden />

      {status === "idle" ? (
        <button
          type="button"
          onClick={start}
          className="flex items-center gap-2 rounded-xl border border-line px-5 py-2.5 text-sm font-semibold transition hover:border-fg/40 active:scale-[0.98]"
        >
          <Icon name="volume" className="h-4 w-4" />
          Listen in Hinglish
        </button>
      ) : (
        <div className="basis-full rounded-2xl border border-line bg-surface p-4 text-left shadow-sm">
          {status === "preparing" && (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-sm text-muted">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-fg motion-reduce:animate-none" />
                Preparing Hinglish audio. The first part takes a few seconds...
              </div>
              <button type="button" onClick={stop} className={smallButton}>
                Cancel
              </button>
            </div>
          )}

          {status === "error" && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p
                role="alert"
                className="text-sm text-red-600 dark:text-red-400"
              >
                {message}
              </p>
              <div className="flex gap-2">
                <button type="button" onClick={start} className={smallButton}>
                  Try again
                </button>
                <button type="button" onClick={stop} className={smallButton}>
                  Close
                </button>
              </div>
            </div>
          )}

          {(status === "playing" ||
            status === "paused" ||
            status === "done") && (
            <>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={status === "done" ? replay : toggle}
                  aria-label={
                    status === "done"
                      ? "Play again"
                      : status === "playing"
                        ? "Pause"
                        : "Play"
                  }
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-fg transition hover:brightness-95 active:scale-95"
                >
                  <Icon
                    name={status === "playing" ? "pause" : "play"}
                    className="h-4 w-4"
                  />
                </button>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">Hinglish audio</p>
                  <p className="text-xs text-muted">
                    {status === "done"
                      ? "Finished"
                      : `Part ${index + 1} of ${parts.length}`}
                  </p>
                  <div className="mt-2">
                    <ProgressBar
                      done={status === "done" ? parts.length : index}
                      total={parts.length}
                    />
                  </div>
                </div>

                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={download}
                    disabled={saving}
                    className={smallButton}
                  >
                    {saving ? "Preparing..." : "Download"}
                  </button>
                  <button type="button" onClick={stop} className={smallButton}>
                    Close
                  </button>
                </div>
              </div>

              {status !== "done" && parts[index] && (
                <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-muted">
                  {parts[index]}
                </p>
              )}
              {message && (
                <p
                  role="alert"
                  className="mt-2 text-xs text-red-600 dark:text-red-400"
                >
                  {message}
                </p>
              )}
            </>
          )}
        </div>
      )}
    </>
  );
}
