import { useEffect, useRef, useState } from "react";
import { api } from "../../utils/api";
import { mergeWavBlobs } from "../../utils/audio";
import { downloadBlob } from "../../utils/export/download";
import Icon from "../ui/Icon";

const FALLBACK_CPS = 14; // characters spoken per second, until the real speed is measured

const formatTime = (seconds) => {
  const s = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

// Length of a WAV file, read from its header (the server writes a plain 44-byte header)
async function wavSeconds(blob) {
  const h = new DataView(await blob.slice(0, 44).arrayBuffer());
  const channels = h.getUint16(22, true);
  const rate = h.getUint32(24, true);
  const bits = h.getUint16(34, true);
  const bytesPerSecond = rate * channels * (bits / 8);
  return bytesPerSecond > 0 ? (blob.size - 44) / bytesPerSecond : 0;
}

const smallButton =
  "rounded-xl border border-line px-3 py-1.5 text-xs font-medium transition hover:border-fg/40 disabled:opacity-60";

export default function HinglishPlayer({ lessonId, fileName }) {
  const audioRef = useRef(null);
  const urlRef = useRef(null);
  const loadedRef = useRef(new Map()); // part index -> Promise<Blob>
  const countRef = useRef(0);
  const jumpRef = useRef(0); // identifies the latest request to play a part

  // idle | preparing | buffering | playing | paused | done | error
  const [status, setStatus] = useState("idle");
  const [parts, setParts] = useState([]); // the Hinglish text of each part
  const [durations, setDurations] = useState([]); // seconds per part, null until generated
  const [index, setIndex] = useState(0);
  const [time, setTime] = useState(0); // seconds into the current part
  const [dragPos, setDragPos] = useState(null); // slider position while dragging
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

  // Smooth progress: read the playback time every frame while playing
  useEffect(() => {
    if (status !== "playing") return;
    let frame;

    const tick = () => {
      const audio = audioRef.current;
      if (audio) setTime(audio.currentTime);
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [status]);

  // ---- one timeline for the whole lesson ----
  const knownSeconds = durations.reduce((n, d) => n + (d ?? 0), 0);
  const knownChars = parts.reduce(
    (n, p, i) => n + (durations[i] != null ? p.length : 0),
    0,
  );
  const charsPerSecond =
    knownSeconds > 0 ? knownChars / knownSeconds : FALLBACK_CPS;
  const lengths = parts.map(
    (p, i) => durations[i] ?? p.length / charsPerSecond,
  );
  const offsets = lengths.map((_, i) =>
    lengths.slice(0, i).reduce((n, l) => n + l, 0),
  );
  const total = lengths.reduce((n, l) => n + l, 0);
  const exact = parts.length > 0 && durations.every((d) => d != null);
  const position = (offsets[index] ?? 0) + time;
  const shown = dragPos ?? position;

  const loadPart = (i) => {
    if (!loadedRef.current.has(i)) {
      const promise = api.getAudioPart(lessonId, i).then(async (blob) => {
        const seconds = await wavSeconds(blob);
        setDurations((d) => {
          const copy = d.slice();
          copy[i] = seconds;
          return copy;
        });
        return blob;
      });
      promise.catch(() => loadedRef.current.delete(i)); // allows a retry after a failure
      loadedRef.current.set(i, promise);
    }
    return loadedRef.current.get(i);
  };

  const playPart = async (i, { initial = false, startAt = 0 } = {}) => {
    const audio = audioRef.current;
    const ticket = ++jumpRef.current;

    audio.pause();
    setStatus(initial ? "preparing" : "buffering");
    setIndex(i);
    setTime(startAt);

    let blob;
    try {
      blob = await loadPart(i);
    } catch (err) {
      if (ticket === jumpRef.current) {
        setMessage(err.message);
        setStatus("error");
      }
      return;
    }
    if (ticket !== jumpRef.current) return; // a newer request replaced this one

    const url = URL.createObjectURL(blob);
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = url;
    audio.src = url;
    if (startAt > 0) audio.currentTime = startAt;

    try {
      await audio.play();
      if (ticket === jumpRef.current) setStatus("playing");
    } catch (err) {
      if (ticket !== jumpRef.current || err.name === "AbortError") return;
      if (err.name === "NotAllowedError") {
        setStatus("paused"); // the browser wants a tap on Play
      } else {
        setMessage(err.message);
        setStatus("error");
      }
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
      setDurations(Array(texts.length).fill(null));
      await playPart(0, { initial: true });
    } catch (err) {
      setMessage(err.message);
      setStatus("error");
    }
  };

  const retry = () => {
    setMessage("");
    if (countRef.current > 0) playPart(index, { startAt: time });
    else start();
  };

  const handleEnded = () => {
    const next = index + 1;
    if (next >= countRef.current) {
      setStatus("done");
      return;
    }
    playPart(next);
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

  // Jump to a point on the whole-lesson timeline
  const seekTo = (pos) => {
    setDragPos(null);

    let target = 0;
    for (let i = offsets.length - 1; i >= 0; i--) {
      if (pos >= offsets[i]) {
        target = i;
        break;
      }
    }
    const within = Math.max(
      0,
      Math.min(pos - offsets[target], lengths[target] - 0.1),
    );

    if ((status === "playing" || status === "paused") && target === index) {
      audioRef.current.currentTime = within; // this part is already loaded
      setTime(within);
    } else {
      playPart(target, { startAt: within });
    }
  };

  const commitSeek = () => {
    if (dragPos !== null) seekTo(dragPos);
  };

  const stop = () => {
    jumpRef.current += 1; // cancels any part that is still loading
    audioRef.current.pause();
    setStatus("idle");
    setIndex(0);
    setTime(0);
    setDragPos(null);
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

  const buffering = status === "buffering";
  const canSeek =
    status === "playing" || status === "paused" || status === "done";
  const inPlayer = canSeek || buffering;

  return (
    <>
      <audio ref={audioRef} onEnded={handleEnded} hidden />

      {status === "idle" ? (
        <button
          type="button"
          onClick={start}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-line px-5 py-2.5 text-sm font-semibold transition hover:border-fg/40 active:scale-[0.98] sm:w-auto"
        >
          <Icon name="volume" className="h-4 w-4" />
          Listen in Hinglish
        </button>
      ) : (
        <div className="w-full rounded-2xl border border-line bg-surface p-4 text-left shadow-sm">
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
                <button type="button" onClick={retry} className={smallButton}>
                  Try again
                </button>
                <button type="button" onClick={stop} className={smallButton}>
                  Close
                </button>
              </div>
            </div>
          )}

          {inPlayer && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={status === "done" ? () => playPart(0) : toggle}
                    disabled={buffering}
                    aria-label={
                      status === "done"
                        ? "Play again"
                        : status === "playing"
                          ? "Pause"
                          : "Play"
                    }
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-fg transition hover:brightness-95 active:scale-95 disabled:opacity-80"
                  >
                    {buffering ? (
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-accent-fg/30 border-t-accent-fg motion-reduce:animate-none" />
                    ) : (
                      <Icon
                        name={status === "playing" ? "pause" : "play"}
                        className="h-4 w-4"
                      />
                    )}
                  </button>

                  <div>
                    <p className="text-xs text-muted">
                      {buffering
                        ? "Preparing this part..."
                        : status === "done"
                          ? "Finished"
                          : status === "paused"
                            ? "Paused"
                            : "Playing"}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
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

              <div className="mt-3 flex items-center gap-3">
                <span className="w-10 text-right text-xs tabular-nums text-muted">
                  {formatTime(status === "done" ? total : shown)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={total || 0}
                  step={0.1}
                  value={Math.min(
                    status === "done" ? total : shown,
                    total || 0,
                  )}
                  onChange={(e) => setDragPos(Number(e.target.value))}
                  onPointerUp={commitSeek}
                  onKeyUp={commitSeek}
                  disabled={!canSeek}
                  aria-label="Seek in the lesson audio"
                  className="h-1.5 flex-1 cursor-pointer accent-accent disabled:cursor-default disabled:opacity-50"
                />
                <span className="w-12 text-xs tabular-nums text-muted">
                  {exact ? "" : "~"}
                  {formatTime(total)}
                </span>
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
